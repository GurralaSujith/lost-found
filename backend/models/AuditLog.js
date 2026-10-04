const mongoose = require('mongoose');
const { adminDb } = require('../config/db');

const auditLogSchema = new mongoose.Schema({
  _id: { 
    type: String, 
    default: () => 'AUD' + Date.now().toString().slice(-4) + Math.floor(Math.random() * 10) 
  },
  adminId: { 
    type: String, 
    ref: 'Admin' 
  },
  action: { 
    type: String, 
    required: true 
  },
  targetType: { 
    type: String, 
    default: 'item' 
  },
  targetId: { 
    type: String 
  },
  description: { 
    type: String, 
    required: true 
  },
  details: { 
    type: String 
  },
  performedBy: { 
    type: String 
  },
  performerName: { 
    type: String, 
    default: 'RECLAIM Administrator' 
  },
  ipAddress: { 
    type: String, 
    default: '127.0.0.1' 
  },
  success: { 
    type: Boolean, 
    default: true 
  },
  timestamp: { 
    type: Date, 
    default: Date.now 
  }
}, { 
  timestamps: true,
  collection: 'audit_logs'
});

module.exports = adminDb.model('AuditLog', auditLogSchema);
