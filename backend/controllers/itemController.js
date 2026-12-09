const Item = require('../models/Item');
const User = require('../models/User');
const Category = require('../models/Category');
const Location = require('../models/Location');
const Claim = require('../models/Claim');
const Match = require('../models/Match');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');

const calculateSimilarity = (itemA, itemB) => {
  let score = 0;
  const reasons = [];

  if (itemA.categoryId && itemB.categoryId && itemA.categoryId.toString() === itemB.categoryId.toString()) {
    score += 40;
    reasons.push('Same category match');
  }

  if (itemA.brand && itemB.brand && itemA.brand.trim().toLowerCase() === itemB.brand.trim().toLowerCase()) {
    score += 25;
    reasons.push(`Exact brand match: ${itemA.brand}`);
  }

  if (itemA.locationId && itemB.locationId && itemA.locationId.toString() === itemB.locationId.toString()) {
    score += 20;
    reasons.push('Reported at the same campus facility');
  }

  if (itemA.color && itemB.color && (
    itemA.color.toLowerCase().includes(itemB.color.toLowerCase()) ||
    itemB.color.toLowerCase().includes(itemA.color.toLowerCase())
  )) {
    score += 15;
    reasons.push(`Matching color tones (${itemA.color})`);
  }

  const wordsA = (itemA.title + ' ' + (itemA.tags || []).join(' ')).toLowerCase().split(/\s+/);
  const wordsB = (itemB.title + ' ' + (itemB.tags || []).join(' ')).toLowerCase().split(/\s+/);
  const common = wordsA.filter(word => word.length > 3 && wordsB.includes(word));
  if (common.length > 0) {
    score = Math.min(100, score + common.length * 5);
    reasons.push(`Keyword correlation: ${common.slice(0, 3).join(', ')}`);
  }

  return { score: Math.min(score, 99), reasons };
};

// GET /api/items
exports.getItems = async (req, res) => {
  try {
    const { type, status, categoryId, locationId, search, color, brand, sort } = req.query;
    const filter = {};

    if (type && type !== 'all') {
      filter.type = type.toLowerCase();
    }
    if (status && status !== 'all') {
      filter.status = status.toLowerCase();
    }
    if (categoryId && categoryId !== 'all') {
      filter.categoryId = categoryId;
    }
    if (locationId && locationId !== 'all') {
      filter.locationId = locationId;
    }
    if (color && color !== 'all') {
      filter.color = { $regex: color, $options: 'i' };
    }
    if (brand && brand !== 'all') {
      filter.brand = { $regex: brand, $options: 'i' };
    }
    if (search && search.trim() !== '') {
      const q = search.trim();
      filter.$or = [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { brand: { $regex: q, $options: 'i' } },
        { color: { $regex: q, $options: 'i' } },
        { tags: { $in: [new RegExp(q, 'i')] } }
      ];
    }

    let query = Item.find(filter)
      .populate({ path: 'categoryId', model: Category, select: 'name icon slug' })
      .populate({ path: 'locationId', model: Location, select: 'name building floor' })
      .populate({ path: 'reportedBy', model: User, select: 'name email role department avatar studentId' });

    if (sort === 'value_desc') {
      query = query.sort({ estimatedValue: -1 });
    } else if (sort === 'oldest') {
      query = query.sort({ dateReported: 1 });
    } else {
      query = query.sort({ dateReported: -1, createdAt: -1 });
    }

    const items = await query.exec();
    res.json({ success: true, count: items.length, items });
  } catch (error) {
    console.error('Error in getItems:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/items/stats
exports.getItemStats = async (req, res) => {
  try {
    const [
      totalLost,
      totalFound,
      activeReports,
      possibleMatches,
      pendingClaims,
      totalClaims,
      recoveredItems
    ] = await Promise.all([
      Item.countDocuments({ type: 'lost' }),
      Item.countDocuments({ type: 'found' }),
      Item.countDocuments({ status: 'active' }),
      Match.countDocuments({ status: { $in: ['potential', 'verified'] } }),
      Claim.countDocuments({ status: { $in: ['pending', 'under_review'] } }),
      Claim.countDocuments(),
      Item.countDocuments({ status: { $in: ['returned', 'claimed', 'resolved'] } })
    ]);

    res.json({
      success: true,
      stats: {
        totalItems: totalLost + totalFound,
        totalLost,
        totalFound,
        activeReports,
        possibleMatches,
        pendingClaims,
        totalClaims,
        recoveredItems
      }
    });
  } catch (error) {
    console.error('Error in getItemStats:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/items/featured
exports.getFeaturedItems = async (req, res) => {
  try {
    const items = await Item.find()
      .populate({ path: 'categoryId', model: Category, select: 'name icon slug' })
      .populate({ path: 'locationId', model: Location, select: 'name building floor' })
      .populate({ path: 'reportedBy', model: User, select: 'name email role avatar' })
      .sort({ dateReported: -1 })
      .limit(6);

    const featured = items.length > 0 ? items[0] : null;
    const secondary = items.length > 1 ? items.slice(1, 6) : [];

    res.json({
      success: true,
      featured,
      secondary
    });
  } catch (error) {
    console.error('Error in getFeaturedItems:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/items/:id
exports.getItemById = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id)
      .populate({ path: 'categoryId', model: Category, select: 'name icon slug description' })
      .populate({ path: 'locationId', model: Location, select: 'name building floor description' })
      .populate({ path: 'reportedBy', model: User, select: 'name email role department avatar studentId phone' });

    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    // Find related matches for this item
    const matches = await Match.find({
      $or: [{ lostItemId: item._id }, { foundItemId: item._id }]
    })
      .populate({
        path: 'lostItemId',
        model: Item,
        populate: [
          { path: 'categoryId', model: Category }, 
          { path: 'locationId', model: Location }
        ]
      })
      .populate({
        path: 'foundItemId',
        model: Item,
        populate: [
          { path: 'categoryId', model: Category }, 
          { path: 'locationId', model: Location }
        ]
      });

    res.json({ success: true, item, matches });
  } catch (error) {
    console.error('Error in getItemById:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/items
exports.createItem = async (req, res) => {
  try {
    const {
      type,
      title,
      description,
      categoryId,
      locationId,
      color,
      brand,
      tags,
      imageUrl,
      estimatedValue,
      contactEmail,
      contactPhone,
      dateReported
    } = req.body;

    if (!title || !description || !categoryId || !locationId || !imageUrl) {
      return res.status(400).json({
        success: false,
        message: 'Title, description, category, location, and image are required.'
      });
    }

    // Process tags array
    let processedTags = [];
    if (Array.isArray(tags)) {
      processedTags = tags.map(t => t.trim()).filter(Boolean);
    } else if (typeof tags === 'string') {
      processedTags = tags.split(',').map(t => t.trim()).filter(Boolean);
    }

    const reporter = req.user.id;

    const newItem = new Item({
      type: type || 'lost',
      title,
      description,
      categoryId,
      locationId,
      reportedBy: reporter,
      color: color || '',
      brand: brand || '',
      tags: processedTags,
      imageUrl,
      estimatedValue: Number(estimatedValue) || 0,
      contactEmail,
      contactPhone,
      dateReported: dateReported ? new Date(dateReported) : new Date(),
      status: 'active'
    });

    const savedItem = await newItem.save();
    const populatedItem = await Item.findById(savedItem._id)
      .populate({ path: 'categoryId', model: Category })
      .populate({ path: 'locationId', model: Location })
      .populate({ path: 'reportedBy', model: User });

    // Run auto-matcher against complementary items (lost vs found)
    const oppositeType = savedItem.type === 'lost' ? 'found' : 'lost';
    const complementaryCandidates = await Item.find({
      type: oppositeType,
      status: { $in: ['active', 'matched'] }
    });

    for (const candidate of complementaryCandidates) {
      const { score, reasons } = calculateSimilarity(savedItem, candidate);
      if (score >= 60) {
        const lostId = savedItem.type === 'lost' ? savedItem._id : candidate._id;
        const foundId = savedItem.type === 'found' ? savedItem._id : candidate._id;

        await Match.create({
          lostItemId: lostId,
          foundItemId: foundId,
          matchScore: score,
          reasons,
          status: 'potential'
        });

        // Trigger notification
        await Notification.create({
          userId: savedItem.reportedBy,
          title: `Potential Match Detected (${score}%)`,
          message: `Your reported ${savedItem.type} item "${savedItem.title}" has a strong match in the system.`,
          type: 'match',
          link: '/matches'
        });
      }
    }

    // Log to audit log
    await AuditLog.create({
      action: 'ITEM_REPORTED',
      performedBy: reporter,
      details: `New ${savedItem.type} report created: ${savedItem.title}`,
      description: `New ${savedItem.type} report created: ${savedItem.title}`,
      targetType: 'Item',
      targetId: savedItem._id
    });

    res.status(201).json({
      success: true,
      message: 'Item reported successfully',
      item: populatedItem
    });
  } catch (error) {
    console.error('Error in createItem:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/items/:id
exports.updateItem = async (req, res) => {
  try {
    const updated = await Item.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate({ path: 'categoryId', model: Category })
      .populate({ path: 'locationId', model: Location })
      .populate({ path: 'reportedBy', model: User });

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    res.json({ success: true, item: updated });
  } catch (error) {
    console.error('Error in updateItem:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/items/:id
exports.deleteItem = async (req, res) => {
  try {
    const item = await Item.findByIdAndDelete(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }
    // Delete associated matches
    await Match.deleteMany({
      $or: [{ lostItemId: item._id }, { foundItemId: item._id }]
    });

    res.json({ success: true, message: 'Item and associated records deleted' });
  } catch (error) {
    console.error('Error in deleteItem:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
