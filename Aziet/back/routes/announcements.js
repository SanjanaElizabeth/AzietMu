const express = require('express');
const { body, validationResult, param, query } = require('express-validator');
const Announcement = require('../models/Announcement');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/announcements
// @desc    Get all active announcements with filters
// @access  Public
router.get('/', [
  query('category').optional().isString().withMessage('Category must be a string'),
  query('priority').optional().isIn(['low', 'normal', 'high', 'urgent']).withMessage('Invalid priority'),
  query('targetAudience').optional().isIn(['all', 'students', 'faculty', 'staff', 'alumni', 'parents']).withMessage('Invalid target audience'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      category,
      priority,
      targetAudience,
      search,
      limit = 20,
      page = 1,
      sort = 'latest'
    } = req.query;

    const now = new Date();
    let query = {
      validFrom: { $lte: now },
      validUntil: { $gte: now },
      isActive: true
    };
    
    if (category) query.category = category;
    if (priority) query.priority = priority;
    if (targetAudience) query.targetAudience = targetAudience;
    
    // Search functionality
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [
        { heading: searchRegex },
        { description: searchRegex },
        { tags: { $in: [searchRegex] } }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    let sortQuery = {};
    switch (sort) {
      case 'latest':
        sortQuery = { isPinned: -1, publishedAt: -1 };
        break;
      case 'oldest':
        sortQuery = { publishedAt: 1 };
        break;
      case 'priority':
        sortQuery = { isPinned: -1, priority: 1, publishedAt: -1 };
        break;
      case 'expiring':
        sortQuery = { validUntil: 1 };
        break;
      case 'popular':
        sortQuery = { viewCount: -1 };
        break;
      default:
        sortQuery = { isPinned: -1, publishedAt: -1 };
    }

    const [announcements, totalCount] = await Promise.all([
      Announcement.find(query)
        .sort(sortQuery)
        .limit(parseInt(limit))
        .skip(skip),
      Announcement.countDocuments(query)
    ]);

    res.json({
      success: true,
      count: announcements.length,
      totalCount,
      totalPages: Math.ceil(totalCount / parseInt(limit)),
      currentPage: parseInt(page),
      announcements
    });

  } catch (error) {
    console.error('Get announcements error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching announcements'
    });
  }
});

// @route   GET /api/announcements/categories
// @desc    Get all categories with counts
// @access  Public
router.get('/categories', async (req, res) => {
  try {
    const now = new Date();
    const categories = await Announcement.aggregate([
      { 
        $match: { 
          validFrom: { $lte: now },
          validUntil: { $gte: now },
          isActive: true 
        } 
      },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      categories
    });

  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching categories'
    });
  }
});

// @route   GET /api/announcements/urgent
// @desc    Get urgent announcements
// @access  Public
router.get('/urgent', async (req, res) => {
  try {
    const urgentAnnouncements = await Announcement.getUrgentAnnouncements();

    res.json({
      success: true,
      count: urgentAnnouncements.length,
      announcements: urgentAnnouncements
    });

  } catch (error) {
    console.error('Get urgent announcements error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching urgent announcements'
    });
  }
});

// @route   GET /api/announcements/recent
// @desc    Get recent announcements for homepage
// @access  Public
router.get('/recent', async (req, res) => {
  try {
    const { limit = 5 } = req.query;
    
    const recentAnnouncements = await Announcement.getActiveAnnouncements(parseInt(limit));

    res.json({
      success: true,
      count: recentAnnouncements.length,
      announcements: recentAnnouncements
    });

  } catch (error) {
    console.error('Get recent announcements error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching recent announcements'
    });
  }
});

// @route   GET /api/announcements/:id
// @desc    Get single announcement by ID
// @access  Public
router.get('/:id', [
  param('id').isMongoId().withMessage('Invalid announcement ID')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid announcement ID',
        errors: errors.array()
      });
    }

    const announcement = await Announcement.findOne({ 
      _id: req.params.id, 
      isActive: true 
    });

    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found'
      });
    }

    // Increment view count
    await announcement.incrementView();

    res.json({
      success: true,
      announcement
    });

  } catch (error) {
    console.error('Get announcement by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching announcement'
    });
  }
});

// @route   POST /api/announcements
// @desc    Create new announcement (admin only)
// @access  Private
router.post('/', auth, [
  body('heading')
    .trim()
    .isLength({ min: 1, max: 150 })
    .withMessage('Heading is required and must be less than 150 characters'),
  body('description')
    .trim()
    .isLength({ min: 1, max: 2000 })
    .withMessage('Description is required and must be less than 2000 characters'),
  body('posterImage')
    .matches(/^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i)
    .withMessage('Please provide a valid image URL (jpg, jpeg, png, gif, webp)'),
  body('category')
    .isIn(['Academic', 'Events', 'Sports', 'Cultural', 'Technical', 'Placement', 'Admission', 'Examination', 'Holiday', 'General', 'Emergency', 'Workshop', 'Competition', 'Other'])
    .withMessage('Please select a valid category'),
  body('validUntil')
    .isISO8601()
    .withMessage('Please provide a valid expiry date'),
  body('priority')
    .optional()
    .isIn(['low', 'normal', 'high', 'urgent'])
    .withMessage('Invalid priority level'),
  body('targetAudience')
    .optional()
    .isIn(['all', 'students', 'faculty', 'staff', 'alumni', 'parents'])
    .withMessage('Invalid target audience'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    // Validate validUntil is in the future
    const validUntil = new Date(req.body.validUntil);
    if (validUntil <= new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Expiry date must be in the future'
      });
    }

    const announcementData = {
      ...req.body,
      validUntil: validUntil,
      author: {
        name: req.adminDoc.name || 'ASIET Administration',
        email: req.adminDoc.email || 'admin@aziet.edu',
        department: req.body.author?.department || 'Administration'
      }
    };

    const announcement = new Announcement(announcementData);
    await announcement.save();

    res.status(201).json({
      success: true,
      message: 'Announcement created successfully',
      announcement
    });

  } catch (error) {
    console.error('Create announcement error:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => ({
        field: err.path,
        message: err.message
      }));
      
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error creating announcement'
    });
  }
});

// @route   PUT /api/announcements/:id
// @desc    Update announcement (admin only)
// @access  Private
router.put('/:id', auth, [
  param('id').isMongoId().withMessage('Invalid announcement ID'),
  body('heading')
    .optional()
    .trim()
    .isLength({ min: 1, max: 150 })
    .withMessage('Heading must be less than 150 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 1, max: 2000 })
    .withMessage('Description must be less than 2000 characters'),
  body('posterImage')
    .optional()
    .matches(/^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i)
    .withMessage('Please provide a valid image URL'),
  body('validUntil')
    .optional()
    .isISO8601()
    .withMessage('Please provide a valid expiry date')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const announcement = await Announcement.findOne({ 
      _id: req.params.id, 
      isActive: true 
    });

    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found'
      });
    }

    // Update fields
    Object.keys(req.body).forEach(key => {
      if (key === 'validUntil') {
        announcement[key] = new Date(req.body[key]);
      } else if (key !== '_id' && key !== 'createdAt' && key !== 'updatedAt') {
        announcement[key] = req.body[key];
      }
    });

    await announcement.save();

    res.json({
      success: true,
      message: 'Announcement updated successfully',
      announcement
    });

  } catch (error) {
    console.error('Update announcement error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating announcement'
    });
  }
});

// @route   PATCH /api/announcements/:id/toggle-pin
// @desc    Toggle pin status of announcement (admin only)
// @access  Private
router.patch('/:id/toggle-pin', auth, [
  param('id').isMongoId().withMessage('Invalid announcement ID')
], async (req, res) => {
  try {
    const announcement = await Announcement.findOne({ 
      _id: req.params.id, 
      isActive: true 
    });

    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found'
      });
    }

    announcement.isPinned = !announcement.isPinned;
    await announcement.save();

    res.json({
      success: true,
      message: `Announcement ${announcement.isPinned ? 'pinned' : 'unpinned'} successfully`,
      announcement
    });

  } catch (error) {
    console.error('Toggle pin error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error toggling pin status'
    });
  }
});

// @route   DELETE /api/announcements/:id
// @desc    Delete announcement (admin only)
// @access  Private
router.delete('/:id', auth, [
  param('id').isMongoId().withMessage('Invalid announcement ID')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid announcement ID',
        errors: errors.array()
      });
    }

    const announcement = await Announcement.findOne({ 
      _id: req.params.id, 
      isActive: true 
    });

    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found'
      });
    }

    // Soft delete
    announcement.isActive = false;
    await announcement.save();

    res.json({
      success: true,
      message: 'Announcement deleted successfully'
    });

  } catch (error) {
    console.error('Delete announcement error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting announcement'
    });
  }
});

// @route   GET /api/announcements/stats/overview
// @desc    Get announcement statistics (admin only)
// @access  Private
router.get('/stats/overview', auth, async (req, res) => {
  try {
    const now = new Date();
    
    const [
      totalActive,
      urgentCount,
      expiringSoon,
      categoryStats,
      recentViews
    ] = await Promise.all([
      Announcement.countDocuments({
        validFrom: { $lte: now },
        validUntil: { $gte: now },
        isActive: true
      }),
      Announcement.countDocuments({
        priority: { $in: ['urgent', 'high'] },
        validFrom: { $lte: now },
        validUntil: { $gte: now },
        isActive: true
      }),
      Announcement.countDocuments({
        validUntil: { 
          $gte: now, 
          $lte: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000) 
        },
        isActive: true
      }),
      Announcement.aggregate([
        { 
          $match: { 
            validFrom: { $lte: now },
            validUntil: { $gte: now },
            isActive: true 
          } 
        },
        { $group: { _id: '$category', count: { $sum: 1 } } }
      ]),
      Announcement.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: null, totalViews: { $sum: '$viewCount' } } }
      ])
    ]);

    const stats = {
      totalActive,
      urgentCount,
      expiringSoon,
      categoryStats,
      totalViews: recentViews[0]?.totalViews || 0
    };

    res.json({
      success: true,
      stats
    });

  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching statistics'
    });
  }
});

module.exports = router;