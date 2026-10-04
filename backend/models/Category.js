const mongoose = require('mongoose');
const { itemsDb } = require('../config/db');

const categorySchema = new mongoose.Schema({
  _id: { 
    type: String, 
    default: () => 'CAT' + Date.now().toString().slice(-4) + Math.floor(Math.random() * 10) 
  },
  name: { type: String, required: true },
  slug: { type: String },
  icon: { type: String },
  description: { type: String },
  priority: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  itemCount: { type: Number, default: 0 }
}, { 
  timestamps: true,
  collection: 'categories'
});

module.exports = itemsDb.model('Category', categorySchema);
