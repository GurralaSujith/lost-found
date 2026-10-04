const { authenticateToken, authenticateUser, JWT_SECRET } = require('./authMiddleware');
const { requireAdmin } = require('./adminMiddleware');

module.exports = {
  authenticateUser,
  authenticateToken,
  requireAdmin,
  JWT_SECRET
};
