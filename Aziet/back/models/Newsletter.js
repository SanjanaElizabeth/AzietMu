const mongoose = require('mongoose');

const newsletterSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Newsletter title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  month: {
    type: String,
    required: [true, 'Month is required'],
    enum: ['January', 'February', 'March', 'April', 'May', 'June', 
           'July', 'August', 'September', 'October', 'November', 'December'],
    index: true
  },
  year: {
    type: Number,
    required: [true, 'Year is required'],
    min: [2020, 'Year must be 2020 or later'],
    max: [2030, 'Year cannot exceed 2030'],
    index: true
  },
  link: {
    type: String,
    required: [true, 'Newsletter link is required'],
    trim: true,
    validate: {
      validator: function(v) {
        return /^https?:\/\/.+/.test(v);
      },
      message: 'Please enter a valid URL starting with http:// or https://'
    }
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters'],
    default: ''
  },
  thumbnailUrl: {
    type: String,
    trim: true,
    validate: {
      validator: function(v) {
        if (!v) return true; // Optional field
        return /^https?:\/\/.+/.test(v);
      },
      message: 'Please enter a valid URL for thumbnail'
    }
  },
  isActive: {
    type: Boolean,
    default: true,
    index: true
  },
  downloadCount: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for formatted month-year
newsletterSchema.virtual('monthYear').get(function() {
  return `${this.month} ${this.year}`;
});

// Virtual for display title
newsletterSchema.virtual('displayTitle').get(function() {
  return this.title || `Newsletter - ${this.month} ${this.year}`;
});

// Compound index for efficient queries
newsletterSchema.index({ year: -1, month: 1 });
newsletterSchema.index({ year: -1, month: 1, isActive: 1 });

// Ensure unique newsletter per month-year
newsletterSchema.index({ month: 1, year: 1 }, { unique: true });

// Static method to get newsletters by year
newsletterSchema.statics.getByYear = function(year) {
  return this.find({ year, isActive: true })
    .sort({ month: 1 });
};

// Static method to get all active newsletters
newsletterSchema.statics.getAllActive = function() {
  return this.find({ isActive: true })
    .sort({ year: -1, month: -1 });
};

// Static method to get recent newsletters
newsletterSchema.statics.getRecent = function(limit = 6) {
  return this.find({ isActive: true })
    .sort({ year: -1, month: -1 })
    .limit(limit);
};

// Pre-save middleware to set default title
newsletterSchema.pre('save', function(next) {
  if (!this.title) {
    this.title = `Newsletter - ${this.month} ${this.year}`;
  }
  next();
});

// Method to increment download count
newsletterSchema.methods.incrementDownload = function() {
  this.downloadCount += 1;
  return this.save();
};

const Newsletter = mongoose.model('Newsletter', newsletterSchema);

module.exports = Newsletter;