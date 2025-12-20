const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { get } = require('../database/db');
const sessionManager = require('../services/sessionManager');

const router = express.Router();

// All session routes require authentication
router.use(requireAuth);

/**
 * POST /api/sessions/create
 * Create a new MindSync session for an episode
 */
router.post('/create', async (req, res) => {
  try {
    const { episodeId, vdoFeeds } = req.body;
    const userId = req.session.userId;
    const username = req.session.username;

    if (!episodeId) {
      return res.status(400).json({
        success: false,
        message: 'Episode ID is required'
      });
    }

    // Fetch episode data
    const episode = await get(
      'SELECT * FROM episodes WHERE id = ? AND is_deleted = 0',
      [episodeId]
    );

    if (!episode) {
      return res.status(404).json({
        success: false,
        message: 'Episode not found'
      });
    }

    // Parse episode data
    const episodeData = JSON.parse(episode.rundown_json);

    // Create session with video feeds
    const session = sessionManager.createSession(
      episodeId,
      episodeData,
      { userId, username },
      vdoFeeds || { feed1: '', feed2: '', feed3: '' }
    );

    res.status(201).json({
      success: true,
      message: 'Session created successfully',
      data: sessionManager.getSessionInfo(session.sessionId)
    });
  } catch (error) {
    console.error('Create session error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating session'
    });
  }
});

/**
 * GET /api/sessions/:sessionId
 * Get session details
 */
router.get('/:sessionId', (req, res) => {
  try {
    const { sessionId } = req.params;
    const session = sessionManager.getSessionInfo(sessionId);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    res.json({
      success: true,
      data: session
    });
  } catch (error) {
    console.error('Get session error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching session'
    });
  }
});

/**
 * GET /api/sessions/episode/:episodeId
 * Get all active sessions for an episode
 */
router.get('/episode/:episodeId', (req, res) => {
  try {
    const { episodeId } = req.params;
    const sessions = sessionManager.getSessionsByEpisode(parseInt(episodeId));

    res.json({
      success: true,
      data: sessions
    });
  } catch (error) {
    console.error('Get episode sessions error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching sessions'
    });
  }
});

/**
 * GET /api/sessions/:sessionId/stream
 * Server-Sent Events endpoint for real-time updates
 */
router.get('/:sessionId/stream', (req, res) => {
  const { sessionId } = req.params;
  const userId = req.session.userId;
  const username = req.session.username;

  const session = sessionManager.getSession(sessionId);

  if (!session) {
    return res.status(404).json({
      success: false,
      message: 'Session not found'
    });
  }

  // Set up SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no'); // Disable nginx buffering

  // Add participant to session and get unique connectionId
  const connectionId = sessionManager.addParticipant(sessionId, { userId, username }, res);

  if (!connectionId) {
    return res.status(500).json({
      success: false,
      message: 'Failed to join session'
    });
  }

  // Send initial state
  sessionManager.sendInitialState(sessionId, connectionId);

  // Send keep-alive comment every 30 seconds to prevent timeout
  const keepAliveInterval = setInterval(() => {
    try {
      res.write(': keep-alive\n\n');
    } catch (error) {
      clearInterval(keepAliveInterval);
    }
  }, 30000);

  // Handle client disconnect
  req.on('close', () => {
    clearInterval(keepAliveInterval);
    sessionManager.removeParticipant(sessionId, connectionId);
    console.log(`Client disconnected from session ${sessionId} (connection: ${connectionId})`);
  });
});

/**
 * POST /api/sessions/:sessionId/update
 * Update session state (teleprompter position, etc.)
 */
router.post('/:sessionId/update', (req, res) => {
  try {
    const { sessionId } = req.params;
    const userId = req.session.userId;
    const username = req.session.username;
    const { state } = req.body;

    const session = sessionManager.getSession(sessionId);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Update state and broadcast to all participants
    const success = sessionManager.updateState(
      sessionId,
      state,
      { userId, username }
    );

    if (!success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to update session state'
      });
    }

    res.json({
      success: true,
      message: 'State updated successfully',
      data: session.currentState
    });
  } catch (error) {
    console.error('Update session error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating session'
    });
  }
});

/**
 * POST /api/sessions/:sessionId/start
 * Start the session (change status from waiting to active)
 */
router.post('/:sessionId/start', (req, res) => {
  try {
    const { sessionId } = req.params;

    const success = sessionManager.updateStatus(sessionId, 'active');

    if (!success) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    res.json({
      success: true,
      message: 'Session started'
    });
  } catch (error) {
    console.error('Start session error:', error);
    res.status(500).json({
      success: false,
      message: 'Error starting session'
    });
  }
});

/**
 * POST /api/sessions/:sessionId/end
 * End the session
 */
router.post('/:sessionId/end', (req, res) => {
  try {
    const { sessionId } = req.params;

    const success = sessionManager.endSession(sessionId);

    if (!success) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    res.json({
      success: true,
      message: 'Session ended successfully'
    });
  } catch (error) {
    console.error('End session error:', error);
    res.status(500).json({
      success: false,
      message: 'Error ending session'
    });
  }
});

/**
 * GET /api/sessions/stats
 * Get session statistics (for debugging/monitoring)
 */
router.get('/stats', (req, res) => {
  try {
    const stats = sessionManager.getStats();

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching stats'
    });
  }
});

module.exports = router;
