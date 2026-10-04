const mongoose = require('mongoose');
const { itemsDb } = require('../config/db');

const locationSchema = new mongoose.Schema({
  _id: { 
    type: String, 
    default: () => 'LOC' + Date.now().toString().slice(-4) + Math.floor(Math.random() * 10) 
  },
  name: { type: String, required: true },
  building: { type: String, default: '' },
  floor: { type: mongoose.Schema.Types.Mixed, default: '' },
  area: { type: String, default: '' },
  city: { type: String, default: '' },
  roomNumber: { type: String, default: '' },
  description: { type: String, default: '' },
  isActive: { type: Boolean, default: true }
}, { 
  timestamps: true,
  collection: 'locations'
});

module.exports = itemsDb.model('Location', locationSchema);
