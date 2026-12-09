const express = require('express');
const router = express.Router();
const matchController = require('../controllers/matchController');
const { authenticateUser } = require('../middleware/auth');

router.use(authenticateUser);
router.get('/', matchController.getMatches);
router.put('/:id/status', matchController.updateMatchStatus);
router.post('/recalculate', matchController.recalculateMatches);

module.exports = router;
