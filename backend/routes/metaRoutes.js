const express = require('express');
const router = express.Router();
const metaController = require('../controllers/metaController');
const { authenticateUser, requireAdmin } = require('../middleware/auth');

router.get('/categories', metaController.getCategories);
router.get('/locations', metaController.getLocations);
router.get('/users', authenticateUser, requireAdmin, metaController.getUsers);
router.get('/users/:id', authenticateUser, metaController.getUserById);
router.get('/users/:id/activity', authenticateUser, metaController.getUserActivity);

module.exports = router;
