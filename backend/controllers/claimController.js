const Claim = require('../models/Claim');
const Item = require('../models/Item');
const User = require('../models/User');
const Category = require('../models/Category');
const Location = require('../models/Location');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');

// GET /api/claims
exports.getClaims = async (req, res) => {
  try {
    const { status, claimantId } = req.query;
    const filter = {};
    if (status && status !== 'all') {
      filter.status = status;
    }
    if (req.user.role === 'admin' && claimantId) {
      filter.claimantId = claimantId;
    } else if (req.user.role !== 'admin') {
      filter.claimantId = req.user.id;
    }

    const claims = await Claim.find(filter)
      .populate({
        path: 'itemId',
        model: Item,
        populate: [
          { path: 'categoryId', model: Category }, 
          { path: 'locationId', model: Location }
        ]
      })
      .populate({ path: 'claimantId', model: User, select: 'name email role department studentId avatar phone' })
      .populate({ path: 'reviewedBy', model: User, select: 'name email role department' })
      .sort({ createdAt: -1, dateClaimed: -1 });

    res.json({ success: true, count: claims.length, claims });
  } catch (error) {
    console.error('Error in getClaims:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/claims
exports.createClaim = async (req, res) => {
  try {
    const { itemId, evidence, proofImageUrl, reason } = req.body;
    const effectiveClaimantId = req.user.id;

    if (!itemId || (!evidence && !reason)) {
      return res.status(400).json({
        success: false,
        message: 'Item ID and evidence or reason are required'
      });
    }

    const item = await Item.findById(itemId);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }
    if (item.type !== 'found') {
      return res.status(400).json({ success: false, message: 'Claims can only be filed for found items' });
    }

    const existingClaim = await Claim.findOne({
      itemId,
      claimantId: effectiveClaimantId,
      status: { $in: ['pending', 'under_review', 'approved'] }
    });
    if (existingClaim) {
      return res.status(409).json({ success: false, message: 'You already have an active claim for this item' });
    }

    const newClaim = new Claim({
      itemId,
      claimantId: effectiveClaimantId,
      evidence: evidence || reason || 'Proof submitted via claim form',
      reason: reason || (typeof evidence === 'string' ? evidence : 'Proof of ownership provided'),
      proofImageUrl: proofImageUrl || '',
      status: 'pending',
      dateClaimed: new Date(),
      submittedAt: new Date()
    });

    const savedClaim = await newClaim.save();

    // Notify item reporter
    await Notification.create({
      userId: item.reportedBy,
      title: 'New Ownership Claim Filed',
      message: `Someone submitted an ownership claim on "${item.title}". Campus Security will review the verification evidence.`,
      type: 'claim',
      link: '/claims'
    });

    // Record Audit Log
    await AuditLog.create({
      action: 'CLAIM_SUBMITTED',
      performedBy: effectiveClaimantId,
      details: `Claim submitted for item ${item.title} (${itemId})`,
      description: `Claim submitted for item ${item.title} (${itemId})`,
      targetType: 'Claim',
      targetId: savedClaim._id
    });

    const populatedClaim = await Claim.findById(savedClaim._id)
      .populate({
        path: 'itemId',
        model: Item,
        populate: [{ path: 'categoryId', model: Category }, { path: 'locationId', model: Location }]
      })
      .populate({ path: 'claimantId', model: User });

    res.status(201).json({
      success: true,
      message: 'Claim submitted for security verification',
      claim: populatedClaim
    });
  } catch (error) {
    console.error('Error in createClaim:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/claims/:id
exports.updateClaimStatus = async (req, res) => {
  try {
    const { status, reviewNotes, comments } = req.body;
    const allowedStatuses = ['pending', 'under_review', 'approved', 'rejected', 'returned'];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'A valid claim status is required' });
    }
    const reviewer = req.user.id;

    const claim = await Claim.findById(req.params.id);
    if (!claim) {
      return res.status(404).json({ success: false, message: 'Claim not found' });
    }

    claim.status = status || claim.status;
    if (reviewNotes) claim.reviewNotes = reviewNotes;
    if (comments) claim.comments = comments;
    claim.reviewedBy = reviewer;
    claim.reviewedAt = new Date();

    await claim.save();

    // If approved, update item status to claimed/returned
    if (status === 'approved' || status === 'returned') {
      await Item.findByIdAndUpdate(claim.itemId, {
        status: status === 'returned' ? 'returned' : 'claimed',
        resolutionDate: new Date()
      });
    }

    // Notify claimant
    await Notification.create({
      userId: claim.claimantId,
      title: `Claim ${status.toUpperCase().replace('_', ' ')}`,
      message: `Your ownership claim for the item has been marked as ${status}. ${reviewNotes || comments || ''}`,
      type: 'claim',
      link: '/claims'
    });

    res.json({ success: true, message: 'Claim updated successfully', claim });
  } catch (error) {
    console.error('Error in updateClaimStatus:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
