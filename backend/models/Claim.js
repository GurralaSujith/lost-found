const mongoose = require('mongoose');
const { claimsDb } = require('../config/db');

const claimSchema = new mongoose.Schema({
  _id: { 
    type: String, 
    default: () => 'CLM' + Date.now().toString().slice(-4) + Math.floor(Math.random() * 10) 
  },
  itemId: { 
    type: String, 
    ref: 'Item',
    required: true 
  },
  claimantId: { 
    type: String, 
    ref: 'User',
    required: true 
  },
  reason: {
    type: String
  },
  evidence: { 
    type: mongoose.Schema.Types.Mixed, 
    default: '' 
  },
  proofImageUrl: { 
    type: String 
  },
  status: { 
    type: String, 
    enum: ['pending', 'under_review', 'approved', 'rejected', 'returned'],
    default: 'pending' 
  },
  dateClaimed: { 
    type: Date, 
    default: Date.now 
  },
  submittedAt: {
    type: Date,
    default: Date.now
  },
  reviewNotes: { 
    type: String 
  },
  comments: {
    type: String
  },
  reviewedBy: { 
    type: String, 
    ref: 'User' 
  },
  reviewedAt: {
    type: Date
  }
}, { 
  timestamps: true,
  collection: 'claims'
});

module.exports = claimsDb.model('Claim', claimSchema);
