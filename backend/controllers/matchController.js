const Match = require('../models/Match');
const Item = require('../models/Item');
const User = require('../models/User');
const Category = require('../models/Category');
const Location = require('../models/Location');
const calculateSimilarity = require('../utils/matching');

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
