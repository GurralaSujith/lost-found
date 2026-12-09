const User = require('../models/User');
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const Match = require('../models/Match');
const Report = require('../models/Report');
const AuditLog = require('../models/AuditLog');
const Admin = require('../models/Admin');
const Category = require('../models/Category');
const Location = require('../models/Location');

// Helper to log audit actions
const createAuditRecord = async (adminUser, action, targetType, targetId, description, ipAddress = '127.0.0.1') => {
  try {
    await AuditLog.create({
      adminId: adminUser.id || 'ADM0001',
      performedBy: adminUser.id || 'ADM0001',
      performerName: adminUser.name || 'RECLAIM Administrator',
      action,
      targetType,
      targetId: String(targetId),
      description,
      ipAddress,
      success: true,
      timestamp: new Date()
    });
  } catch (err) {
    console.warn('[Audit Log Write Warning]:', err.message);
  }
};

/**
 * GET /api/admin/stats
 * Real statistics from the 5 MongoDB databases
 */
exports.getAdminStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalLost,
      totalFound,
      activeReports,
      resolvedReports,
      pendingClaims,
      totalMatches,
      recentReports,
      recentUsers,
      recentLogs
    ] = await Promise.all([
      User.countDocuments(),
      Item.countDocuments({ type: 'lost' }),
      Item.countDocuments({ type: 'found' }),
      Item.countDocuments({ status: 'active' }),
      Item.countDocuments({ status: { $in: ['returned', 'claimed', 'resolved'] } }),
      Claim.countDocuments({ status: { $in: ['pending', 'under_review'] } }),
      Match.countDocuments(),
      Item.find()
        .populate({ path: 'reportedBy', model: User, select: 'name email department' })
        .sort({ createdAt: -1 })
        .limit(5),
      User.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select('-passwordHash'),
      AuditLog.find()
        .sort({ createdAt: -1, timestamp: -1 })
        .limit(10)
    ]);

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalLost,
        totalFound,
        totalReports: totalLost + totalFound,
        activeReports,
        resolvedReports,
        pendingClaims,
        totalMatches
      },
      recentReports,
      recentUsers,
      recentLogs
    });
  } catch (error) {
    console.error('Error in getAdminStats:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/admin/users
 * Real users from lost_found_users_db.users with report counts
 */
exports.getAdminUsers = async (req, res) => {
  try {
    const { search, department, status, role } = req.query;
    const filter = {};

    if (status && status !== 'all') {
      filter.status = status;
    }
    if (role && role !== 'all') {
      filter.role = role;
    }
    if (department && department !== 'all') {
      filter.department = { $regex: department, $options: 'i' };
    }
    if (search && search.trim() !== '') {
      const q = search.trim();
      filter.$or = [
        { name: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
        { studentId: { $regex: q, $options: 'i' } },
        { phone: { $regex: q, $options: 'i' } }
      ];
    }

    const users = await User.find(filter).select('-passwordHash').sort({ createdAt: -1 });

    // Fetch report counts per user from lost_found_items_db.items
    const userIds = users.map(u => u._id);
    const itemCounts = await Item.aggregate([
      { $match: { reportedBy: { $in: userIds } } },
      { $group: { _id: '$reportedBy', count: { $sum: 1 } } }
    ]);

    const countMap = {};
    itemCounts.forEach(c => {
      countMap[c._id] = c.count;
    });

    const enrichedUsers = users.map(u => {
      const userObj = u.toObject();
      userObj.reportCount = countMap[u._id] || 0;
      return userObj;
    });

    res.json({ success: true, count: enrichedUsers.length, users: enrichedUsers });
  } catch (error) {
    console.error('Error in getAdminUsers:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/admin/users/:id
 * User details with all their reported items from lost_found_items_db
 */
exports.getUserDetails = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-passwordHash');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const [reports, claims] = await Promise.all([
      Item.find({ reportedBy: user._id })
        .populate({ path: 'categoryId', model: Category })
        .populate({ path: 'locationId', model: Location })
        .sort({ createdAt: -1 }),
      Claim.find({ claimantId: user._id })
        .populate({
          path: 'itemId',
          model: Item,
          populate: [
            { path: 'categoryId', model: Category },
            { path: 'locationId', model: Location }
          ]
        })
        .sort({ createdAt: -1 })
    ]);

    res.json({
      success: true,
      user,
      reports,
      claims
    });
  } catch (error) {
    console.error('Error in getUserDetails:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * PUT /api/admin/users/:id/status
 * Activate or deactivate user account
 */
exports.updateUserStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const isActive = status === 'active';

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { status, isActive },
      { new: true }
    ).select('-passwordHash');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const action = isActive ? 'ACTIVATE_USER' : 'DEACTIVATE_USER';
    await createAuditRecord(
      req.user,
      action,
      'user',
      user._id,
      `Administrator ${action.toLowerCase()} user ${user.name} (${user.email})`,
      req.ip
    );

    res.json({
      success: true,
      message: `User account set to ${status}`,
      user
    });
  } catch (error) {
    console.error('Error in updateUserStatus:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * DELETE /api/admin/items/:id
 * Admin delete report from lost_found_items_db.items
 */
exports.deleteAdminItem = async (req, res) => {
  try {
    const itemId = req.params.id;
    const item = await Item.findById(itemId);

    if (!item) {
      return res.status(404).json({ success: false, message: 'Reported item not found' });
    }

    // Delete item from lost_found_items_db
    await Item.findByIdAndDelete(itemId);

    // Clean up matches in lost_found_matching_db
    await Match.deleteMany({
      $or: [{ lostItemId: itemId }, { foundItemId: itemId }]
    });

    // Record Audit Log
    await createAuditRecord(
      req.user,
      'DELETE_REPORT',
      'item',
      itemId,
      `Admin deleted a ${item.type} report: "${item.title}" (ID: ${itemId})`,
      req.ip
    );

    res.json({
      success: true,
      message: `Report "${item.title}" deleted successfully`,
      deletedId: itemId
    });
  } catch (error) {
    console.error('Error in deleteAdminItem:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * PUT /api/admin/items/:id/status
 * Admin change item status in lost_found_items_db
 */
exports.updateAdminItemStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const updated = await Item.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    )
      .populate({ path: 'categoryId', model: Category })
      .populate({ path: 'locationId', model: Location })
      .populate({ path: 'reportedBy', model: User, select: 'name email' });

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    await createAuditRecord(
      req.user,
      'UPDATE_REPORT_STATUS',
      'item',
      updated._id,
      `Admin changed status of item "${updated.title}" to "${status}"`,
      req.ip
    );

    res.json({ success: true, message: 'Status updated', item: updated });
  } catch (error) {
    console.error('Error in updateAdminItemStatus:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/admin/claims
 * Real claims from lost_found_claims_db
 */
exports.getAdminClaims = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status && status !== 'all') {
      filter.status = status;
    }

    const claims = await Claim.find(filter)
      .populate({
        path: 'itemId',
        model: Item,
        populate: [{ path: 'categoryId', model: Category }, { path: 'locationId', model: Location }]
      })
      .populate({ path: 'claimantId', model: User, select: 'name email phone department studentId' })
      .sort({ createdAt: -1, dateClaimed: -1 });

    res.json({ success: true, count: claims.length, claims });
  } catch (error) {
    console.error('Error in getAdminClaims:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * PUT /api/admin/claims/:id/status
 * Admin update claim status
 */
exports.updateAdminClaimStatus = async (req, res) => {
  try {
    const { status, comments, reviewNotes } = req.body;
    const allowedStatuses = ['pending', 'under_review', 'approved', 'rejected', 'returned'];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'A valid claim status is required' });
    }

    const updated = await Claim.findByIdAndUpdate(
      req.params.id,
      {
        status,
        ...(comments ? { comments } : {}),
        ...(reviewNotes ? { reviewNotes } : {}),
        reviewedBy: req.user.id,
        reviewedAt: new Date()
      },
      { new: true }
    )
      .populate({ path: 'itemId', model: Item })
      .populate({ path: 'claimantId', model: User });

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Claim not found' });
    }

    if (status === 'approved' || status === 'returned') {
      const itemId = updated.itemId?._id || updated.itemId;
      if (itemId) {
        await Item.findByIdAndUpdate(itemId, {
          status: status === 'returned' ? 'returned' : 'claimed',
          resolutionDate: new Date()
        });
      }
    }

    await createAuditRecord(
      req.user,
      'UPDATE_CLAIM_STATUS',
      'claim',
      updated._id,
      `Admin updated claim status to "${status}"`,
      req.ip
    );

    res.json({ success: true, message: 'Claim updated', claim: updated });
  } catch (error) {
    console.error('Error in updateAdminClaimStatus:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/admin/matches
 * Real matching data from lost_found_matching_db
 */
exports.getAdminMatches = async (req, res) => {
  try {
    const matches = await Match.find()
      .populate({ path: 'lostItemId', model: Item })
      .populate({ path: 'foundItemId', model: Item })
      .sort({ matchScore: -1, score: -1, createdAt: -1 });

    res.json({ success: true, count: matches.length, matches });
  } catch (error) {
    console.error('Error in getAdminMatches:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/admin/audit-logs
 * Real audit logs from lost_found_admin_db
 */
exports.getAuditLogs = async (req, res) => {
  try {
    const logs = await AuditLog.find()
      .sort({ createdAt: -1, timestamp: -1 })
      .limit(100);
    res.json({ success: true, count: logs.length, logs });
  } catch (error) {
    console.error('Error in getAuditLogs:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/admin/reports (User moderation flag reports)
 */
exports.getReports = async (req, res) => {
  try {
    const reports = await Report.find()
      .populate({ path: 'itemId', model: Item })
      .populate({ path: 'reportedBy', model: User, select: 'name email role' })
      .sort({ createdAt: -1 });
    res.json({ success: true, reports });
  } catch (error) {
    console.error('Error in getReports:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * POST /api/admin/reports
 */
exports.createReport = async (req, res) => {
  try {
    const { itemId, reason, notes } = req.body;
    if (!itemId || !reason) {
      return res.status(400).json({ success: false, message: 'Item ID and reason are required' });
    }

    const report = await Report.create({
      itemId,
      reportedBy: req.user.id,
      reason,
      notes: notes || ''
    });

    res.status(201).json({ success: true, message: 'Report submitted for moderation', report });
  } catch (error) {
    console.error('Error in createReport:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * PUT /api/admin/reports/:id/status
 */
exports.updateReportStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;
    const report = await Report.findByIdAndUpdate(
      req.params.id,
      { status, ...(notes ? { notes } : {}) },
      { new: true }
    );
    res.json({ success: true, report });
  } catch (error) {
    console.error('Error in updateReportStatus:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
