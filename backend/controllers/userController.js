const User = require('../models/User');
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const Category = require('../models/Category');
const Location = require('../models/Location');
const AuditLog = require('../models/AuditLog');

// GET /api/users
exports.getUsers = async (req, res) => {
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

    const users = await User.find(filter).select('-passwordHash -password').sort({ createdAt: -1 });

    // Enriched with report count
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
    console.error('Error in getUsers:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/users/:id
exports.getUserById = async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.id !== req.params.id) {
      return res.status(403).json({ success: false, message: 'You can only view your own profile' });
    }

    const user = await User.findById(req.params.id).select('-passwordHash -password');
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
    console.error('Error in getUserById:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// PATCH /api/users/:id/status
exports.updateUserStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ success: false, message: 'Status is required' });
    }

    const isActive = status === 'active';
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { status, isActive },
      { new: true }
    ).select('-passwordHash -password');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    try {
      await AuditLog.create({
        adminId: req.user ? req.user.id : 'ADMIN',
        action: isActive ? 'ACTIVATE_USER' : 'DEACTIVATE_USER',
        targetType: 'user',
        targetId: user._id,
        description: `User ${user.name} (${user.email}) status changed to ${status}`,
        timestamp: new Date()
      });
    } catch (e) {
      console.warn('Audit log write skipped:', e.message);
    }

    res.json({
      success: true,
      message: `User status updated to ${status}`,
      user
    });
  } catch (error) {
    console.error('Error in updateUserStatus:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
