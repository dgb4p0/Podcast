const express = require('express');
const multer = require('multer');
const { body, validationResult } = require('express-validator');
const { requireAuth } = require('../middleware/auth');
const { run, get, all } = require('../database/db');

const router = express.Router();

// Configure multer for JSON file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/json') {
      cb(null, true);
    } else {
      cb(new Error('Only JSON files are allowed'));
    }
  }
});

// All episode routes require authentication
router.use(requireAuth);

/**
 * GET /api/episodes
 * Get all episodes for authenticated user
 */
router.get('/', async (req, res) => {
  try {
    const userId = req.session.userId;
    const { page = 1, limit = 10, sort = 'date', order = 'desc', search = '' } = req.query;

    const offset = (page - 1) * limit;
    const orderBy = sort === 'date' ? 'created_at' : 'episode_title';
    const orderDir = order === 'asc' ? 'ASC' : 'DESC';

    let query = `
      SELECT id, episode_title, episode_number, episode_date, created_at, updated_at
      FROM episodes
      WHERE user_id = ? AND is_deleted = 0
    `;
    const params = [userId];

    // Add search filter
    if (search) {
      query += ' AND (episode_title LIKE ? OR episode_number LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    // Add ordering and pagination
    query += ` ORDER BY ${orderBy} ${orderDir} LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), parseInt(offset));

    const episodes = await all(query, params);

    // Get total count for pagination
    let countQuery = 'SELECT COUNT(*) as total FROM episodes WHERE user_id = ? AND is_deleted = 0';
    const countParams = [userId];

    if (search) {
      countQuery += ' AND (episode_title LIKE ? OR episode_number LIKE ?)';
      countParams.push(`%${search}%`, `%${search}%`);
    }

    const { total } = await get(countQuery, countParams);

    res.json({
      success: true,
      data: {
        episodes,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalEpisodes: total,
          limit: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error('Get episodes error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching episodes'
    });
  }
});

/**
 * GET /api/episodes/:id
 * Get single episode by ID
 */
router.get('/:id', async (req, res) => {
  try {
    const userId = req.session.userId;
    const { id } = req.params;

    const episode = await get(
      'SELECT * FROM episodes WHERE id = ? AND user_id = ? AND is_deleted = 0',
      [id, userId]
    );

    if (!episode) {
      return res.status(404).json({
        success: false,
        message: 'Episode not found'
      });
    }

    // Parse JSON rundown
    const episodeData = {
      id: episode.id,
      ...JSON.parse(episode.rundown_json),
      created_at: episode.created_at,
      updated_at: episode.updated_at
    };

    res.json({
      success: true,
      data: episodeData
    });
  } catch (error) {
    console.error('Get episode error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching episode'
    });
  }
});

/**
 * POST /api/episodes
 * Create new episode
 */
router.post('/',
  [
    body('metadata.episodeTitle').trim().isLength({ min: 3, max: 100 }).withMessage('Episode title must be 3-100 characters'),
    body('metadata.episodeNumber').notEmpty().withMessage('Episode number is required'),
    body('metadata.date').isISO8601().withMessage('Invalid date format')
  ],
  async (req, res) => {
    try {
      // Validate input
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: errors.array()
        });
      }

      const userId = req.session.userId;
      const { metadata, intro, mainContent, outro } = req.body;

      // Check for duplicate episode number
      const existing = await get(
        'SELECT id FROM episodes WHERE user_id = ? AND episode_number = ? AND is_deleted = 0',
        [userId, metadata.episodeNumber]
      );

      if (existing) {
        return res.status(400).json({
          success: false,
          message: 'Episode number already exists'
        });
      }

      // Store complete rundown as JSON
      const rundownJson = JSON.stringify({ metadata, intro, mainContent, outro });

      const result = await run(
        `INSERT INTO episodes (user_id, episode_title, episode_number, episode_date, rundown_json)
         VALUES (?, ?, ?, ?, ?)`,
        [userId, metadata.episodeTitle, metadata.episodeNumber, metadata.date, rundownJson]
      );

      res.status(201).json({
        success: true,
        message: 'Episode created successfully',
        data: {
          id: result.id,
          metadata
        }
      });
    } catch (error) {
      console.error('Create episode error:', error);
      res.status(500).json({
        success: false,
        message: 'Error creating episode'
      });
    }
  }
);

/**
 * PUT /api/episodes/:id
 * Update existing episode
 */
router.put('/:id',
  [
    body('metadata.episodeTitle').trim().isLength({ min: 3, max: 100 }),
    body('metadata.episodeNumber').notEmpty(),
    body('metadata.date').isISO8601()
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: errors.array()
        });
      }

      const userId = req.session.userId;
      const { id } = req.params;
      const { metadata, intro, mainContent, outro } = req.body;

      // Verify ownership
      const episode = await get(
        'SELECT id FROM episodes WHERE id = ? AND user_id = ? AND is_deleted = 0',
        [id, userId]
      );

      if (!episode) {
        return res.status(404).json({
          success: false,
          message: 'Episode not found'
        });
      }

      const rundownJson = JSON.stringify({ metadata, intro, mainContent, outro });

      await run(
        `UPDATE episodes
         SET episode_title = ?, episode_number = ?, episode_date = ?,
             rundown_json = ?, updated_at = CURRENT_TIMESTAMP
         WHERE id = ? AND user_id = ?`,
        [metadata.episodeTitle, metadata.episodeNumber, metadata.date, rundownJson, id, userId]
      );

      res.json({
        success: true,
        message: 'Episode updated successfully',
        data: { id, metadata }
      });
    } catch (error) {
      console.error('Update episode error:', error);
      res.status(500).json({
        success: false,
        message: 'Error updating episode'
      });
    }
  }
);

/**
 * DELETE /api/episodes/:id
 * Soft delete episode
 */
router.delete('/:id', async (req, res) => {
  try {
    const userId = req.session.userId;
    const { id } = req.params;

    const result = await run(
      'UPDATE episodes SET is_deleted = 1 WHERE id = ? AND user_id = ?',
      [id, userId]
    );

    if (result.changes === 0) {
      return res.status(404).json({
        success: false,
        message: 'Episode not found'
      });
    }

    res.json({
      success: true,
      message: 'Episode deleted successfully'
    });
  } catch (error) {
    console.error('Delete episode error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting episode'
    });
  }
});

/**
 * POST /api/episodes/:id/duplicate
 * Duplicate an episode
 */
router.post('/:id/duplicate', async (req, res) => {
  try {
    const userId = req.session.userId;
    const { id } = req.params;

    const episode = await get(
      'SELECT * FROM episodes WHERE id = ? AND user_id = ? AND is_deleted = 0',
      [id, userId]
    );

    if (!episode) {
      return res.status(404).json({
        success: false,
        message: 'Episode not found'
      });
    }

    // Parse and modify the rundown
    const rundown = JSON.parse(episode.rundown_json);
    rundown.metadata.episodeTitle += ' (Copy)';
    rundown.metadata.episodeNumber += '-copy';

    const rundownJson = JSON.stringify(rundown);

    const result = await run(
      `INSERT INTO episodes (user_id, episode_title, episode_number, episode_date, rundown_json)
       VALUES (?, ?, ?, ?, ?)`,
      [userId, rundown.metadata.episodeTitle, rundown.metadata.episodeNumber, rundown.metadata.date, rundownJson]
    );

    res.status(201).json({
      success: true,
      message: 'Episode duplicated successfully',
      data: {
        id: result.id,
        metadata: rundown.metadata
      }
    });
  } catch (error) {
    console.error('Duplicate episode error:', error);
    res.status(500).json({
      success: false,
      message: 'Error duplicating episode'
    });
  }
});

/**
 * GET /api/episodes/:id/export
 * Export episode as JSON file
 */
router.get('/:id/export', async (req, res) => {
  try {
    const userId = req.session.userId;
    const { id } = req.params;

    const episode = await get(
      'SELECT * FROM episodes WHERE id = ? AND user_id = ? AND is_deleted = 0',
      [id, userId]
    );

    if (!episode) {
      return res.status(404).json({
        success: false,
        message: 'Episode not found'
      });
    }

    const rundown = JSON.parse(episode.rundown_json);
    const filename = `episode-${rundown.metadata.episodeNumber}.json`;

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(JSON.stringify(rundown, null, 2));
  } catch (error) {
    console.error('Export episode error:', error);
    res.status(500).json({
      success: false,
      message: 'Error exporting episode'
    });
  }
});

/**
 * POST /api/episodes/import
 * Import episode from JSON file
 */
router.post('/import', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const userId = req.session.userId;
    const fileContent = req.file.buffer.toString('utf8');

    let rundown;
    try {
      rundown = JSON.parse(fileContent);
    } catch (parseError) {
      return res.status(400).json({
        success: false,
        message: 'Invalid JSON format'
      });
    }

    // Validate required fields
    if (!rundown.metadata || !rundown.metadata.episodeTitle || !rundown.metadata.episodeNumber) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: metadata.episodeTitle and metadata.episodeNumber'
      });
    }

    // Check for duplicate
    const existing = await get(
      'SELECT id FROM episodes WHERE user_id = ? AND episode_number = ? AND is_deleted = 0',
      [userId, rundown.metadata.episodeNumber]
    );

    if (existing) {
      return res.status(400).json({
        success: false,
        message: `Episode number ${rundown.metadata.episodeNumber} already exists. Please modify the episode number in the JSON file.`
      });
    }

    const rundownJson = JSON.stringify(rundown);

    const result = await run(
      `INSERT INTO episodes (user_id, episode_title, episode_number, episode_date, rundown_json)
       VALUES (?, ?, ?, ?, ?)`,
      [userId, rundown.metadata.episodeTitle, rundown.metadata.episodeNumber, rundown.metadata.date, rundownJson]
    );

    res.status(201).json({
      success: true,
      message: 'Episode imported successfully',
      data: {
        id: result.id,
        metadata: rundown.metadata
      }
    });
  } catch (error) {
    console.error('Import episode error:', error);
    res.status(500).json({
      success: false,
      message: 'Error importing episode'
    });
  }
});

module.exports = router;
