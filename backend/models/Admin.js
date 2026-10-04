const mongoose = require('mongoose');
const { adminDb } = require('../config/db');

const adminSchema = new mongoose.Schema({
  _id: { 
    type: String, 
    default: () => 'ADM' + Date.now().toString().slice(-4) + Math.floor(Math.random() * 10) 
  },
  username: { type: String, trim: true },
  email: { type: String, trim: true },
  passwordHash: { type: String, required: true },
  name: { type: String, default: 'RECLAIM Administrator' },
  role: { type: String, default: 'admin' },
  department: { type: String, default: 'Administration' },
  permissions: [{ type: String }],
  status: { type: String, enum: ['active', 'inactive', 'suspended'], default: 'active' },
  isActive: { type: Boolean, default: true },
  lastLogin: { type: Date },
  loginCount: { type: Number, default: 0 }
}, { 
  timestamps: true,
  collection: 'admins'
});

// Remove passwordHash from JSON
adminSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.passwordHash;
    return ret;
  }
});

module.exports = adminDb.model('Admin', adminSchema);
