/**
 * Authentication middleware
 * Checks if user is authenticated via session
 */
const requireAuth = (req, res, next) => {
  if (process.env.BYPASS_AUTH === 'true') {
    if (!req.session.userId) {
      req.session.userId = 1;
      req.session.username = 'dev';
    }
    return next();
  }
  if (!req.session.userId) {
    return res.status(401).json({
      success: false,
      message: 'Not authenticated. Please log in.'
    });
  }
  next();
};

module.exports = { requireAuth };
