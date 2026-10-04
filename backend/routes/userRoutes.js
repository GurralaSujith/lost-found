const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { requireAdmin } = require('../middleware/adminMiddleware');

// Get all users (used by meta queries, or admin oversight)
router.get('/', userController.getUsers);

// Get user by id
router.get('/:id', userController.getUserById);

// Update user status (Requires admin authorization)
router.patch('/:id/status', authenticateToken, requireAdmin, userController.updateUserStatus);
router.put('/:id/status', authenticateToken, requireAdmin, userController.updateUserStatus);

module.exports = router;
