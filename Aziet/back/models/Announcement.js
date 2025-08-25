const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema({
  heading: {
    type: String,
    required: [true, 'Announcement heading is required'],
    trim: true,
    maxlength: [150, 'Heading cannot exceed 150 characters']
  },
  description: {
    type: String,
    required: [true, 'Announcement description is required'],
    trim: true,
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  posterImage: {
    type: String,
    required: [true, 'Poster image is required'],
    validate: {
      validator: function(v) {
        return /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i.test(v);
      },
      message: 'Please enter a valid image URL (jpg, jpeg, png, gif, webp)'
    }
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: [
      'Academic',
      'Events',
      'Sports',
      'Cultural',
      'Technical',
      'Placement',
      'Admission',
      'Examination',
      'Holiday',
      'General',
      'Emergency',
      'Workshop',
      'Competition',
      'Other'
    ],
    index: true
  },
  priority: {
    type: String,
    enum: ['low', 'normal', 'high', 'urgent'],
    default: 'normal',
    index: true
  },
  targetAudience: {
    type: String,
    enum: ['all', 'students', 'faculty', 'staff', 'alumni', 'parents'],
    default: 'all',
    index: true
  },
  validFrom: {
    type: Date,
    default: Date.now,
    index: true
  },
  validUntil: {
    type: Date,
    required: [true, 'Valid until date is required'],
    validate: {
      validator: function(v) {
        return v > this.validFrom;
      },
      message: 'Valid until date must be after valid from date'
    },
    index: true
  },
  author: {
    name: {
      type: String,
      default: 'ASIET Administration'
    },
    email: {
      type: String,
      default: 'admin@aziet.edu'
    },
    department: {
      type: String,
      default: 'Administration'
    }
  },
  attachments: [{
    name: {
      type: String,
      required: true,
      trim: true
    },
    url: {
      type: String,
      required: true,
      validate: {
        validator: function(v) {
          return /^https?:\/\/.+/.test(v);
        },
        message: 'Please enter a valid URL for attachment'
      }
    },
    type: {
      type: String,
      enum: ['pdf', 'doc', 'image', 'link', 'other'],
      default: 'other'
    }
  }],
  tags: [{
    type: String,
    trim: true,
    maxlength: [50, 'Tag cannot exceed 50 characters']
  }],
  viewCount: {
    type: Number,
    default: 0,
    min: 0
  },
  isPinned: {
    type: Boolean,
    default: false,
    index: true
  },
  isActive: {
    type: Boolean,
    default: true,
    index: true
  },
  publishedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for checking if announcement is currently valid
announcementSchema.virtual('isCurrentlyValid').get(function() {
  const now = new Date();
  return now >= this.validFrom && now <= this.validUntil && this.isActive;
});

// Virtual for days remaining
announcementSchema.virtual('daysRemaining').get(function() {
  const now = new Date();
  const timeDiff = this.validUntil - now;
  return Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
});

// Virtual for formatted publish date
announcementSchema.virtual('formattedPublishDate').get(function() {
  return this.publishedAt.toISOString().split('T')[0];
});

// Virtual for priority color
announcementSchema.virtual('priorityColor').get(function() {
  const colors = {
    'low': '#96CEB4',
    'normal': '#4ECDC4',
    'high': '#FECA57',
    'urgent': '#FF6B35'
  };
  return colors[this.priority] || colors.normal;
});

// Compound indexes for efficient queries
announcementSchema.index({ validFrom: 1, validUntil: 1, isActive: 1 });
announcementSchema.index({ category: 1, priority: 1 });
announcementSchema.index({ isPinned: -1, publishedAt: -1 });
announcementSchema.index({ targetAudience: 1, validUntil: -1 });

// Static method to get active announcements
announcementSchema.statics.getActiveAnnouncements = function(limit = 50) {
  const now = new Date();
  return this.find({
    validFrom: { $lte: now },
    validUntil: { $gte: now },
    isActive: true
  })
  .sort({ isPinned: -1, priority: 1, publishedAt: -1 })
  .limit(limit);
};

// Static method to get announcements by category
announcementSchema.statics.getAnnouncementsByCategory = function(category, limit = 20) {
  const now = new Date();
  return this.find({
    category: category,
    validFrom: { $lte: now },
    validUntil: { $gte: now },
    isActive: true
  })
  .sort({ isPinned: -1, publishedAt: -1 })
  .limit(limit);
};

// Static method to get urgent announcements
announcementSchema.statics.getUrgentAnnouncements = function() {
  const now = new Date();
  return this.find({
    priority: { $in: ['urgent', 'high'] },
    validFrom: { $lte: now },
    validUntil: { $gte: now },
    isActive: true
  })
  .sort({ priority: 1, publishedAt: -1 });
};

// Method to increment view count
announcementSchema.methods.incrementView = function() {
  this.viewCount += 1;
  return this.save();
};

// Method to check if announcement is expiring soon (within 3 days)
announcementSchema.methods.isExpiringSoon = function() {
  const now = new Date();
  const threeDaysFromNow = new Date(now.getTime() + (3 * 24 * 60 * 60 * 1000));
  return this.validUntil <= threeDaysFromNow && this.validUntil > now;
};

// Pre-save middleware to auto-expire announcements
announcementSchema.pre('save', function(next) {
  const now = new Date();
  if (this.validUntil < now && this.isActive) {
    this.isActive = false;
  }
  next();
});

const Announcement = mongoose.model('Announcement', announcementSchema);

module.exports = Announcement;