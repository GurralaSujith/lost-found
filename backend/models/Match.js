const mongoose = require('mongoose');
const { matchingDb } = require('../config/db');

const matchSchema = new mongoose.Schema({
  _id: { 
    type: String, 
    default: () => 'MAT' + Date.now().toString().slice(-4) + Math.floor(Math.random() * 10) 
  },
  lostItemId: { 
    type: String, 
    ref: 'Item',
    required: true 
  },
  foundItemId: { 
    type: String, 
    ref: 'Item',
    required: true 
  },
  matchScore: { 
    type: Number, 
    default: 0 
  },
  score: {
    type: Number
  },
  reasons: [{ 
    type: String 
  }],
  status: { 
    type: String, 
    default: 'potential' 
  },
  categoryMatch: { type: Boolean, default: false },
  locationMatch: { type: Boolean, default: false },
  colorMatch: { type: Boolean, default: false },
  dateMatch: { type: Boolean, default: false },
  reviewed: { type: Boolean, default: false },
  notes: { type: String }
}, { 
  timestamps: true,
  collection: 'matches'
});

module.exports = matchingDb.model('Match', matchSchema);
