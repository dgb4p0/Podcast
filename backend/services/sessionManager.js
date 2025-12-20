/**
 * MindSync Session Manager
 * Handles active collaboration sessions with SSE-based real-time updates
 */

class SessionManager {
  constructor() {
    // Store active sessions in memory
    // Format: { sessionId: { session data, participants: Map<userId, {user, res}> } }
    this.sessions = new Map();

    // Cleanup inactive sessions every 5 minutes
    this.cleanupInterval = setInterval(() => this.cleanup(), 5 * 60 * 1000);
  }

  /**
   * Create a new MindSync session
   */
  createSession(episodeId, episodeData, createdBy, vdoFeeds = {}) {
    const sessionId = `ep${episodeId}_${Date.now()}`;

    const session = {
      sessionId,
      episodeId,
      episodeData, // Complete episode rundown
      status: 'waiting', // waiting, active, completed
      participants: new Map(),
      currentState: {
        segmentIndex: 0,
        topicIndex: 0,
        showingTransition: false,
        timerDuration: 900,
        timerRemaining: 900,
        timerRunning: false,
        autoAdvance: false,
        vdoFeeds: vdoFeeds || { feed1: '', feed2: '', feed3: '' },
        controlledBy: createdBy.username
      },
      createdBy,
      createdAt: new Date().toISOString(),
      lastActivity: new Date().toISOString()
    };

    this.sessions.set(sessionId, session);
    console.log(`📺 Created MindSync session: ${sessionId}`);

    return session;
  }

  /**
   * Get session by ID
   */
  getSession(sessionId) {
    return this.sessions.get(sessionId);
  }

  /**
   * Get all active sessions for an episode
   */
  getSessionsByEpisode(episodeId) {
    const sessions = [];
    for (const [id, session] of this.sessions.entries()) {
      if (session.episodeId === episodeId && session.status !== 'completed') {
        sessions.push(this.getSessionInfo(id));
      }
    }
    return sessions;
  }

  /**
   * Get session info without SSE connections (safe for JSON serialization)
   */
  getSessionInfo(sessionId) {
    const session = this.sessions.get(sessionId);
    if (!session) return null;

    return {
      sessionId: session.sessionId,
      episodeId: session.episodeId,
      status: session.status,
      participants: Array.from(session.participants.values()).map(p => ({
        userId: p.user.userId,
        username: p.user.username,
        joinedAt: p.joinedAt
      })),
      participantCount: session.participants.size,
      currentState: session.currentState,
      createdBy: session.createdBy,
      createdAt: session.createdAt,
      lastActivity: session.lastActivity
    };
  }

  /**
   * Add participant to session with SSE connection
   * Returns connectionId for tracking this specific connection
   */
  addParticipant(sessionId, user, res) {
    const session = this.sessions.get(sessionId);
    if (!session) return null;

    // Generate unique connection ID (allows same user from multiple browsers)
    const connectionId = `${user.userId}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const participant = {
      connectionId,
      user,
      res, // SSE response object
      joinedAt: new Date().toISOString()
    };

    session.participants.set(connectionId, participant);
    session.lastActivity = new Date().toISOString();

    // Broadcast user joined event
    this.broadcast(sessionId, {
      type: 'user-joined',
      user: {
        userId: user.userId,
        username: user.username
      },
      participants: this.getParticipantsList(sessionId)
    }, connectionId); // Exclude the connection that just joined

    console.log(`👤 ${user.username} joined session ${sessionId} (${session.participants.size} participants)`);

    return connectionId;
  }

  /**
   * Remove participant from session by connectionId
   */
  removeParticipant(sessionId, connectionId) {
    const session = this.sessions.get(sessionId);
    if (!session) return false;

    const participant = session.participants.get(connectionId);
    if (!participant) return false;

    session.participants.delete(connectionId);
    session.lastActivity = new Date().toISOString();

    // Broadcast user left event
    this.broadcast(sessionId, {
      type: 'user-left',
      user: {
        userId: participant.user.userId,
        username: participant.user.username
      },
      participants: this.getParticipantsList(sessionId)
    });

    console.log(`👋 ${participant.user.username} left session ${sessionId} (${session.participants.size} remaining)`);

    // If no participants left, end the session
    if (session.participants.size === 0) {
      session.status = 'completed';
      console.log(`✅ Session ${sessionId} ended (all participants left)`);
    }

    return true;
  }

  /**
   * Get list of participants for a session
   */
  getParticipantsList(sessionId) {
    const session = this.sessions.get(sessionId);
    if (!session) return [];

    return Array.from(session.participants.values()).map(p => ({
      userId: p.user.userId,
      username: p.user.username,
      joinedAt: p.joinedAt
    }));
  }

  /**
   * Update session state and broadcast to all participants
   */
  updateState(sessionId, newState, updatedBy) {
    const session = this.sessions.get(sessionId);
    if (!session) return false;

    // Update state
    session.currentState = {
      ...session.currentState,
      ...newState
    };
    session.lastActivity = new Date().toISOString();

    // Broadcast state change
    this.broadcast(sessionId, {
      type: 'state-update',
      state: session.currentState,
      updatedBy: updatedBy.username
    });

    return true;
  }

  /**
   * Broadcast message to all participants in a session
   */
  broadcast(sessionId, data, excludeConnectionId = null) {
    const session = this.sessions.get(sessionId);
    if (!session) return;

    const message = `data: ${JSON.stringify(data)}\n\n`;

    for (const [connectionId, participant] of session.participants.entries()) {
      // Skip excluded connection (e.g., the one who triggered the event)
      if (excludeConnectionId && connectionId === excludeConnectionId) continue;

      try {
        participant.res.write(message);
      } catch (error) {
        console.error(`Error broadcasting to connection ${connectionId}:`, error);
        // Remove participant if connection is broken
        this.removeParticipant(sessionId, connectionId);
      }
    }
  }

  /**
   * Send initial state to a newly connected participant
   */
  sendInitialState(sessionId, connectionId) {
    const session = this.sessions.get(sessionId);
    if (!session) return;

    const participant = session.participants.get(connectionId);
    if (!participant) return;

    const initialData = {
      type: 'initial-state',
      session: this.getSessionInfo(sessionId),
      state: session.currentState,
      episodeData: session.episodeData
    };

    const message = `data: ${JSON.stringify(initialData)}\n\n`;

    try {
      participant.res.write(message);
    } catch (error) {
      console.error(`Error sending initial state to connection ${connectionId}:`, error);
    }
  }

  /**
   * Update session status
   */
  updateStatus(sessionId, status) {
    const session = this.sessions.get(sessionId);
    if (!session) return false;

    session.status = status;
    session.lastActivity = new Date().toISOString();

    this.broadcast(sessionId, {
      type: 'status-change',
      status
    });

    return true;
  }

  /**
   * End a session
   */
  endSession(sessionId) {
    const session = this.sessions.get(sessionId);
    if (!session) return false;

    // Notify all participants
    this.broadcast(sessionId, {
      type: 'session-ended',
      message: 'Session has been ended by the host'
    });

    // Close all SSE connections
    for (const [connectionId, participant] of session.participants.entries()) {
      try {
        participant.res.end();
      } catch (error) {
        console.error(`Error closing connection ${connectionId}:`, error);
      }
    }

    session.status = 'completed';
    session.participants.clear();

    console.log(`🛑 Session ${sessionId} ended`);

    return true;
  }

  /**
   * Cleanup inactive sessions (older than 2 hours)
   */
  cleanup() {
    const twoHoursAgo = Date.now() - (2 * 60 * 60 * 1000);

    for (const [sessionId, session] of this.sessions.entries()) {
      const lastActivity = new Date(session.lastActivity).getTime();

      if (lastActivity < twoHoursAgo ||
          (session.status === 'completed' && session.participants.size === 0)) {
        console.log(`🧹 Cleaning up inactive session: ${sessionId}`);
        this.sessions.delete(sessionId);
      }
    }
  }

  /**
   * Get statistics
   */
  getStats() {
    let totalParticipants = 0;
    const sessionsByStatus = {
      waiting: 0,
      active: 0,
      completed: 0
    };

    for (const session of this.sessions.values()) {
      totalParticipants += session.participants.size;
      sessionsByStatus[session.status]++;
    }

    return {
      totalSessions: this.sessions.size,
      totalParticipants,
      sessionsByStatus
    };
  }

  /**
   * Cleanup on shutdown
   */
  destroy() {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }

    // End all active sessions
    for (const sessionId of this.sessions.keys()) {
      this.endSession(sessionId);
    }
  }
}

// Export singleton instance
const sessionManager = new SessionManager();

module.exports = sessionManager;
