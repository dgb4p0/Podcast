const express = require('express');
const { body, validationResult } = require('express-validator');
const { requireAuth } = require('../middleware/auth');
const { run, get } = require('../database/db');

const router = express.Router();

// All settings routes require authentication
router.use(requireAuth);

/**
 * GET /api/settings
 * Get user settings
 */
router.get('/', async (req, res) => {
  try {
    const userId = req.session.userId;

    let settings = await get('SELECT * FROM user_settings WHERE user_id = ?', [userId]);

    // Create default settings if none exist
    if (!settings) {
      await run(
        'INSERT INTO user_settings (user_id) VALUES (?)',
        [userId]
      );

      settings = await get('SELECT * FROM user_settings WHERE user_id = ?', [userId]);
    }

    res.json({
      success: true,
      data: {
        vdoFeeds: {
          feed1: settings.vdo_feed1,
          feed2: settings.vdo_feed2,
          feed3: settings.vdo_feed3
        },
        preferences: {
          defaultTimerDuration: settings.default_timer_duration,
          autoStartTimer: settings.auto_start_timer === 1,
          fontSize: settings.font_size,
          theme: settings.theme
        }
      }
    });
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching settings'
    });
  }
});

/**
 * PUT /api/settings
 * Update user settings
 */
router.put('/',
  [
    body('preferences.fontSize').optional().isInt({ min: 12, max: 32 }).withMessage('Font size must be between 12-32'),
    body('preferences.defaultTimerDuration').optional().isInt({ min: 60, max: 3600 }).withMessage('Timer duration must be 60-3600 seconds')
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
      const { vdoFeeds, preferences } = req.body;

      // Check if settings exist
      const existing = await get('SELECT id FROM user_settings WHERE user_id = ?', [userId]);

      if (!existing) {
        // Create new settings
        await run(
          `INSERT INTO user_settings (user_id, vdo_feed1, vdo_feed2, vdo_feed3,
           default_timer_duration, auto_start_timer, font_size, theme)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            userId,
            vdoFeeds?.feed1 || null,
            vdoFeeds?.feed2 || null,
            vdoFeeds?.feed3 || null,
            preferences?.defaultTimerDuration || 900,
            preferences?.autoStartTimer ? 1 : 0,
            preferences?.fontSize || 18,
            preferences?.theme || 'dark'
          ]
        );
      } else {
        // Update existing settings
        const updates = [];
        const params = [];

        if (vdoFeeds) {
          if (vdoFeeds.feed1 !== undefined) {
            updates.push('vdo_feed1 = ?');
            params.push(vdoFeeds.feed1);
          }
          if (vdoFeeds.feed2 !== undefined) {
            updates.push('vdo_feed2 = ?');
            params.push(vdoFeeds.feed2);
          }
          if (vdoFeeds.feed3 !== undefined) {
            updates.push('vdo_feed3 = ?');
            params.push(vdoFeeds.feed3);
          }
        }

        if (preferences) {
          if (preferences.defaultTimerDuration !== undefined) {
            updates.push('default_timer_duration = ?');
            params.push(preferences.defaultTimerDuration);
          }
          if (preferences.autoStartTimer !== undefined) {
            updates.push('auto_start_timer = ?');
            params.push(preferences.autoStartTimer ? 1 : 0);
          }
          if (preferences.fontSize !== undefined) {
            updates.push('font_size = ?');
            params.push(preferences.fontSize);
          }
          if (preferences.theme !== undefined) {
            updates.push('theme = ?');
            params.push(preferences.theme);
          }
        }

        if (updates.length > 0) {
          updates.push('updated_at = CURRENT_TIMESTAMP');
          params.push(userId);

          await run(
            `UPDATE user_settings SET ${updates.join(', ')} WHERE user_id = ?`,
            params
          );
        }
      }

      res.json({
        success: true,
        message: 'Settings updated successfully'
      });
    } catch (error) {
      console.error('Update settings error:', error);
      res.status(500).json({
        success: false,
        message: 'Error updating settings'
      });
    }
  }
);

module.exports = router;
