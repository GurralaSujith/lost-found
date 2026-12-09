const express = require('express');
const router = express.Router();
const claimController = require('../controllers/claimController');
const { authenticateUser, requireAdmin } = require('../middleware/auth');

router.use(authenticateUser);
router.get('/', claimController.getClaims);
router.post('/', claimController.createClaim);
router.put('/:id', requireAdmin, claimController.updateClaimStatus);

module.exports = router;
