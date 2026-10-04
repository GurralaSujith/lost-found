const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'reclaim-jwt-secret-key-campus-2026';

/**
 * Middleware to authenticate any valid JWT token
 */
const authenticateToken = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication token required'
      });
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Malformed authorization header'
      });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // { id, role, email/username, name }
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Session expired. Please log in again.'
      });
    }
    return res.status(401).json({
      success: false,
      message: 'Invalid authorization token'
    });
  }
};

module.exports = {
  authenticateToken,
  authenticateUser: authenticateToken,
  JWT_SECRET
};
