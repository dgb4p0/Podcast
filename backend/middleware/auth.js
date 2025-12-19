/**
 * Authentication middleware
 * Checks if user is authenticated via session
 */
const requireAuth = (req, res, next) => {
  if (!req.session.userId) {
    return res.status(401).json({
      success: false,
      message: 'Not authenticated. Please log in.'
    });
  }
  next();
};

module.exports = { requireAuth };
