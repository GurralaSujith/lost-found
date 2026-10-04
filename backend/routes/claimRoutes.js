const express = require('express');
const router = express.Router();
const claimController = require('../controllers/claimController');

router.get('/', claimController.getClaims);
router.post('/', claimController.createClaim);
router.put('/:id', claimController.updateClaimStatus);

module.exports = router;
