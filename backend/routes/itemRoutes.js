const express = require('express');
const router = express.Router();
const itemController = require('../controllers/itemController');
const { authenticateUser, requireAdmin } = require('../middleware/auth');

router.get('/stats', itemController.getItemStats);
router.get('/featured', itemController.getFeaturedItems);
router.get('/', itemController.getItems);
router.get('/:id', itemController.getItemById);
router.post('/', authenticateUser, itemController.createItem);
router.put('/:id', authenticateUser, requireAdmin, itemController.updateItem);
router.delete('/:id', authenticateUser, requireAdmin, itemController.deleteItem);

module.exports = router;
