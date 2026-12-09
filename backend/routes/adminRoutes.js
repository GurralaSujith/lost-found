const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticateUser, requireAdmin } = require('../middleware/auth');

// Authenticated campus users may flag a report for moderation.
router.post('/reports', authenticateUser, adminController.createReport);

// All Admin-specific endpoints require authentication + admin role
router.use(authenticateUser);
router.use(requireAdmin);

// Dashboard stats & telemetry
router.get('/stats', adminController.getAdminStats);
router.get('/dashboard', adminController.getAdminStats);
router.get('/audit-logs', adminController.getAuditLogs);

// User management
router.get('/users', adminController.getAdminUsers);
router.get('/users/:id', adminController.getUserDetails);
router.put('/users/:id/status', adminController.updateUserStatus);

// Report & Item management
router.delete('/items/:id', adminController.deleteAdminItem);
router.put('/items/:id/status', adminController.updateAdminItemStatus);

// Claims management
router.get('/claims', adminController.getAdminClaims);
router.put('/claims/:id/status', adminController.updateAdminClaimStatus);

// Matches
router.get('/matches', adminController.getAdminMatches);

// Moderation flag reports
router.get('/reports', adminController.getReports);
router.put('/reports/:id/status', adminController.updateReportStatus);

module.exports = router;
