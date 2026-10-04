const mongoose = require('mongoose');
const { adminDb } = require('../config/db');

const reportSchema = new mongoose.Schema({
  _id: { 
    type: String, 
    default: () => 'REP' + Date.now().toString().slice(-4) + Math.floor(Math.random() * 10) 
  },
  itemId: { 
    type: String, 
    ref: 'Item',
    required: true 
  },
  reportedBy: { 
    type: String, 
    ref: 'User' 
  },
  reason: { 
    type: String, 
    required: true 
  },
  status: { 
    type: String, 
    enum: ['pending', 'reviewed', 'resolved'],
    default: 'pending' 
  },
  notes: { 
    type: String 
  }
}, { 
  timestamps: true,
  collection: 'reports'
});

module.exports = adminDb.model('Report', reportSchema);
