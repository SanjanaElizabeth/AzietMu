const mongoose = require('mongoose');

const lostFoundSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['lost', 'found'],
    required: [true, 'Type is required (lost or found)'],
    index: true
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: [
      'Electronics',
      'Books',
      'Clothing',
      'Accessories', 
      'Documents',
      'Keys',
      'Bags',
      'Stationery',
      'Sports Equipment',
      'Other'
    ],
    index: true
  },
  location: {
    type: String,
    required: [true, 'Location is required'],
    trim: true,
    maxlength: [200, 'Location cannot exceed 200 characters']
  },
  dateReported: {
    type: Date,
    default: Date.now,
    index: true
  },
  dateIncident: {
    type: Date,
    required: [true, 'Date of incident is required']
  },
  contactInfo: {
    name: {
      type: String,
      required: [true, 'Contact name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters']
    },
    email: {
      type: String,
      required: [true, 'Contact email is required'],
      trim: true,
      lowercase: true,
      match: [/^\w+([.-]?\w+)@\w+([.-]?\w+)(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    phone: {
      type: String,
      trim: true,
      match: [/^[\+]?[0-9\s\-\(\)]{10,}$/, 'Please enter a valid phone number']
    }
  },
  status: {
    type: String,
    enum: ['active', 'resolved', 'expired'],
    default: 'active',
    index: true
  },
  reward: {
    type: String,
    trim: true,
    maxlength: [500, 'Reward description cannot exceed 500 characters']
  },
  isActive: {
    type: Boolean,
    default: true,
    index: true
  },
  resolvedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Static method to get recent items
lostFoundSchema.statics.getRecentItems = function(type, limit = 10) {
  return this.find({
    type: type,
    status: 'active',
    isActive: true
  })
  .sort({ dateReported: -1 })
  .limit(limit);
};

const LostFound = mongoose.model('LostFound', lostFoundSchema);

module.exports = LostFound;