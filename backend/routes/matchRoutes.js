const express = require('express');
const router = express.Router();
const matchController = require('../controllers/matchController');

router.get('/', matchController.getMatches);
router.put('/:id/status', matchController.updateMatchStatus);
router.post('/recalculate', matchController.recalculateMatches);

module.exports = router;
