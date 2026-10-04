/**
 * Middleware to enforce Admin role
 * Backend enforces authorization: normal users receive 403 Forbidden
 */
const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Forbidden: Administrator privileges required'
    });
  }
  next();
};

module.exports = {
  requireAdmin,
  adminMiddleware: requireAdmin
};
