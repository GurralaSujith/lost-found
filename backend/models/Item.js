const mongoose = require('mongoose');
const { itemsDb } = require('../config/db');

const itemSchema = new mongoose.Schema({
  _id: { 
    type: String, 
    default: () => 'ITM' + Date.now().toString().slice(-4) + Math.floor(Math.random() * 10) 
  },
  type: { 
    type: String, 
    required: true, 
    enum: ['lost', 'found'],
    default: 'lost' 
  },
  title: { 
    type: String, 
    required: true, 
    trim: true 
  },
  description: { 
    type: String, 
    required: true 
  },
  categoryId: { 
    type: String, 
    ref: 'Category',
    required: true 
  },
  locationId: { 
    type: String, 
    ref: 'Location',
    required: true 
  },
  reportedBy: { 
    type: String, 
    ref: 'User',
    required: true 
  },
  status: { 
    type: String, 
    default: 'active' 
  },
  color: { 
    type: String, 
    trim: true 
  },
  brand: { 
    type: String, 
    trim: true 
  },
  dateReported: { 
    type: Date, 
    default: Date.now 
  },
  tags: [{ 
    type: String, 
    trim: true 
  }],
  imageUrl: { 
    type: String, 
    required: true 
  },
  estimatedValue: { 
    type: Number, 
    default: 0 
  },
  contactEmail: { 
    type: String 
  },
  contactPhone: { 
    type: String 
  },
  additionalNotes: { 
    type: String 
  },
  resolutionDate: { 
    type: Date 
  }
}, { 
  timestamps: true,
  collection: 'items'
});

// Text index for search
itemSchema.index({ title: 'text', description: 'text', brand: 'text', color: 'text' });

module.exports = itemsDb.model('Item', itemSchema);
