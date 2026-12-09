const mongoose = require('mongoose');
const { usersDb } = require('../config/db');

const userSchema = new mongoose.Schema({
  _id: { 
    type: String, 
    default: () => 'USR' + Date.now().toString().slice(-4) + Math.floor(Math.random() * 10) 
  },
  name: { type: String, required: true, trim: true },
  username: { type: String, trim: true, lowercase: true, sparse: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String },
  role: { type: String, default: 'user' },
  studentId: { type: String, trim: true },
  department: { type: String, default: 'General Studies' },
  phone: { type: String, trim: true },
  year: { type: Number },
  city: { type: String },
  avatar: { type: String },
  isVerified: { type: Boolean, default: true },
  status: { type: String, enum: ['active', 'inactive', 'suspended'], default: 'active' },
  isActive: { type: Boolean, default: true }
}, { 
  timestamps: true,
  collection: 'users'
});

// Remove passwordHash from JSON responses
userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.passwordHash;
    return ret;
  }
});

module.exports = usersDb.model('User', userSchema);
