const express = require('express');
const router = express.Router();
const metaController = require('../controllers/metaController');

router.get('/categories', metaController.getCategories);
router.get('/locations', metaController.getLocations);
router.get('/users', metaController.getUsers);
router.get('/users/:id', metaController.getUserById);
router.get('/users/:id/activity', metaController.getUserActivity);

module.exports = router;
