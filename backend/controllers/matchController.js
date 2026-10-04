const Match = require('../models/Match');
const Item = require('../models/Item');
const User = require('../models/User');
const Category = require('../models/Category');
const Location = require('../models/Location');

// Helper similarity calculator
const calculateSimilarity = (itemA, itemB) => {
  let score = 0;
  const reasons = [];

  // Category
  if (itemA.categoryId && itemB.categoryId && itemA.categoryId.toString() === itemB.categoryId.toString()) {
    score += 40;
    reasons.push('Identical item category');
  }

  // Brand
  if (itemA.brand && itemB.brand && itemA.brand.trim().toLowerCase() === itemB.brand.trim().toLowerCase()) {
    score += 25;
    reasons.push(`Matching brand: ${itemA.brand}`);
  }

  // Location
  if (itemA.locationId && itemB.locationId && itemA.locationId.toString() === itemB.locationId.toString()) {
    score += 20;
    reasons.push('Recovered at same campus location');
  }

  // Color
  if (itemA.color && itemB.color && (
    itemA.color.toLowerCase().includes(itemB.color.toLowerCase()) || 
    itemB.color.toLowerCase().includes(itemA.color.toLowerCase())
  )) {
    score += 15;
    reasons.push(`Similar color tones: ${itemA.color}`);
  }

  // Date proximity (within 3 days)
  if (itemA.dateReported && itemB.dateReported) {
    const diffHours = Math.abs(new Date(itemA.dateReported) - new Date(itemB.dateReported)) / (1000 * 60 * 60);
    if (diffHours <= 72) {
      score += 10;
      reasons.push('Reported within proximate time window (< 72 hrs)');
    }
  }

  return { score: Math.min(score, 99), reasons };
};

// GET /api/matches
exports.getMatches = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status && status !== 'all') {
      filter.status = status;
    }

    const matches = await Match.find(filter)
      .populate({
        path: 'lostItemId',
        model: Item,
        populate: [
          { path: 'categoryId', model: Category }, 
          { path: 'locationId', model: Location }, 
          { path: 'reportedBy', model: User, select: 'name email phone avatar' }
        ]
      })
      .populate({
        path: 'foundItemId',
        model: Item,
        populate: [
          { path: 'categoryId', model: Category }, 
          { path: 'locationId', model: Location }, 
          { path: 'reportedBy', model: User, select: 'name email phone avatar' }
        ]
      })
      .sort({ score: -1, matchScore: -1, createdAt: -1 });

    res.json({ success: true, count: matches.length, matches });
  } catch (error) {
    console.error('Error in getMatches:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/matches/:id/status
exports.updateMatchStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const match = await Match.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!match) {
      return res.status(404).json({ success: false, message: 'Match record not found' });
    }

    res.json({ success: true, match });
  } catch (error) {
    console.error('Error in updateMatchStatus:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/matches/recalculate
exports.recalculateMatches = async (req, res) => {
  try {
    const lostItems = await Item.find({ type: 'lost', status: 'active' });
    const foundItems = await Item.find({ type: 'found', status: 'active' });

    let newMatchesCount = 0;

    for (const lost of lostItems) {
      for (const found of foundItems) {
        const { score, reasons } = calculateSimilarity(lost, found);

        if (score >= 45) {
          const existing = await Match.findOne({
            lostItemId: lost._id,
            foundItemId: found._id
          });

          if (!existing) {
            await Match.create({
              lostItemId: lost._id,
              foundItemId: found._id,
              matchScore: score,
              score,
              reasons,
              status: 'potential'
            });
            newMatchesCount++;
          }
        }
      }
    }

    res.json({
      success: true,
      message: `Match matrix recalculated. Generated ${newMatchesCount} new candidate pairings.`,
      newMatchesCount
    });
  } catch (error) {
    console.error('Error in recalculateMatches:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
