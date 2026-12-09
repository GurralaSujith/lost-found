const Category = require('../models/Category');
const Location = require('../models/Location');
const User = require('../models/User');
const Item = require('../models/Item');
const Claim = require('../models/Claim');

// GET /api/categories
exports.getCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json({ success: true, count: categories.length, categories });
  } catch (error) {
    console.error('Error in getCategories:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/locations
exports.getLocations = async (req, res) => {
  try {
    const locations = await Location.find().sort({ name: 1 });
    res.json({ success: true, count: locations.length, locations });
  } catch (error) {
    console.error('Error in getLocations:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/users
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-passwordHash').sort({ name: 1 });
    res.json({ success: true, count: users.length, users });
  } catch (error) {
    console.error('Error in getUsers:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/users/:id
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-passwordHash');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, user });
  } catch (error) {
    console.error('Error in getUserById:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/users/:id/activity
exports.getUserActivity = async (req, res) => {
  try {
    const userId = req.params.id;
    if (req.user.role !== 'admin' && req.user.id !== userId) {
      return res.status(403).json({ success: false, message: 'You can only view your own activity' });
    }

    const user = await User.findById(userId).select('-passwordHash');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const [reportedItems, claims] = await Promise.all([
      Item.find({ reportedBy: userId })
        .populate({ path: 'categoryId', model: Category })
        .populate({ path: 'locationId', model: Location })
        .sort({ createdAt: -1 }),
      Claim.find({ claimantId: userId })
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

    const recoveries = reportedItems.filter(i => i.status === 'returned').length +
      claims.filter(c => c.status === 'approved' || c.status === 'returned').length;

    const pendingClaims = claims.filter(c => c.status === 'pending' || c.status === 'under_review').length;

    res.json({
      success: true,
      user,
      stats: {
        totalReported: reportedItems.length,
        totalClaimed: claims.length,
        recoveries,
        pendingClaims
      },
      reportedItems,
      claims
    });
  } catch (error) {
    console.error('Error in getUserActivity:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
