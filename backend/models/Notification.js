const mongoose = require('mongoose');
const { usersDb } = require('../config/db');

const notificationSchema = new mongoose.Schema({
  _id: { 
    type: String, 
    default: () => 'NTF' + Date.now().toString().slice(-4) + Math.floor(Math.random() * 10) 
  },
  userId: { 
    type: String, 
    ref: 'User' 
  },
  title: { 
    type: String, 
    required: true 
  },
  message: { 
    type: String, 
    required: true 
  },
  type: { 
    type: String, 
    enum: ['match', 'claim', 'status_update', 'system'], 
    default: 'system' 
  },
  link: { 
    type: String 
  },
  isRead: { 
    type: Boolean, 
    default: false 
  }
}, { 
  timestamps: true,
  collection: 'notifications'
});

module.exports = usersDb.model('Notification', notificationSchema);
