const express = require('express');
const { body, validationResult, param } = require('express-validator');
const Newsletter = require('../models/Newsletter');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/newsletters
// @desc    Get all active newsletters
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { year, limit, recent } = req.query;

    let newsletters;

    if (recent === 'true') {
      newsletters = await Newsletter.getRecent(parseInt(limit) || 6);
    } else if (year) {
      newsletters = await Newsletter.getByYear(parseInt(year));
    } else {
      newsletters = await Newsletter.getAllActive();
    }

    res.json({
      success: true,
      count: newsletters.length,
      newsletters
    });

  } catch (error) {
    console.error('Get newsletters error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching newsletters'
    });
  }
});

// @route   GET /api/newsletters/:id
// @desc    Get single newsletter by ID
// @access  Public
router.get('/:id', [
  param('id').isMongoId().withMessage('Invalid newsletter ID')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid newsletter ID',
        errors: errors.array()
      });
    }

    const newsletter = await Newsletter.findOne({ 
      _id: req.params.id, 
      isActive: true 
    });

    if (!newsletter) {
      return res.status(404).json({
        success: false,
        message: 'Newsletter not found'
      });
    }

    res.json({
      success: true,
      newsletter
    });

  } catch (error) {
    console.error('Get newsletter by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching newsletter'
    });
  }
});

// @route   POST /api/newsletters
// @desc    Create new newsletter
// @access  Private (Admin only)
router.post('/', auth, [
  body('month')
    .isIn(['January', 'February', 'March', 'April', 'May', 'June', 
           'July', 'August', 'September', 'October', 'November', 'December'])
    .withMessage('Please select a valid month'),
  body('year')
    .isInt({ min: 2020, max: 2030 })
    .withMessage('Year must be between 2020 and 2030'),
  body('link')
    .isURL()
    .withMessage('Please enter a valid URL for the newsletter link'),
  body('title')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Title cannot exceed 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  body('thumbnailUrl')
    .optional()
    .isURL()
    .withMessage('Please enter a valid URL for thumbnail')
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

    // Check if newsletter for this month-year already exists
    const existingNewsletter = await Newsletter.findOne({
      month: req.body.month,
      year: req.body.year,
      isActive: true
    });

    if (existingNewsletter) {
      return res.status(400).json({
        success: false,
        message: `Newsletter for ${req.body.month} ${req.body.year} already exists`
      });
    }

    const newsletter = new Newsletter(req.body);
    await newsletter.save();

    res.status(201).json({
      success: true,
      message: 'Newsletter created successfully',
      newsletter
    });

  } catch (error) {
    console.error('Create newsletter error:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Newsletter for this month and year already exists'
      });
    }
    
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
      message: 'Server error creating newsletter'
    });
  }
});

// @route   PUT /api/newsletters/:id
// @desc    Update newsletter
// @access  Private (Admin only)
router.put('/:id', auth, [
  param('id').isMongoId().withMessage('Invalid newsletter ID'),
  body('month')
    .optional()
    .isIn(['January', 'February', 'March', 'April', 'May', 'June', 
           'July', 'August', 'September', 'October', 'November', 'December'])
    .withMessage('Please select a valid month'),
  body('year')
    .optional()
    .isInt({ min: 2020, max: 2030 })
    .withMessage('Year must be between 2020 and 2030'),
  body('link')
    .optional()
    .isURL()
    .withMessage('Please enter a valid URL for the newsletter link'),
  body('title')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Title cannot exceed 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  body('thumbnailUrl')
    .optional()
    .isURL()
    .withMessage('Please enter a valid URL for thumbnail')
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

    const newsletter = await Newsletter.findOneAndUpdate(
      { _id: req.params.id, isActive: true },
      req.body,
      { new: true, runValidators: true }
    );

    if (!newsletter) {
      return res.status(404).json({
        success: false,
        message: 'Newsletter not found'
      });
    }

    res.json({
      success: true,
      message: 'Newsletter updated successfully',
      newsletter
    });

  } catch (error) {
    console.error('Update newsletter error:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Newsletter for this month and year already exists'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error updating newsletter'
    });
  }
});

// @route   DELETE /api/newsletters/:id
// @desc    Delete newsletter (soft delete)
// @access  Private (Admin only)
router.delete('/:id', auth, [
  param('id').isMongoId().withMessage('Invalid newsletter ID')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid newsletter ID',
        errors: errors.array()
      });
    }

    const newsletter = await Newsletter.findOne({ 
      _id: req.params.id, 
      isActive: true 
    });

    if (!newsletter) {
      return res.status(404).json({
        success: false,
        message: 'Newsletter not found'
      });
    }

    // Soft delete
    newsletter.isActive = false;
    await newsletter.save();

    res.json({
      success: true,
      message: 'Newsletter deleted successfully'
    });

  } catch (error) {
    console.error('Delete newsletter error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting newsletter'
    });
  }
});

// @route   POST /api/newsletters/:id/download
// @desc    Track newsletter download
// @access  Public
router.post('/:id/download', [
  param('id').isMongoId().withMessage('Invalid newsletter ID')
], async (req, res) => {
  try {
    const newsletter = await Newsletter.findOne({ 
      _id: req.params.id, 
      isActive: true 
    });

    if (!newsletter) {
      return res.status(404).json({
        success: false,
        message: 'Newsletter not found'
      });
    }

    await newsletter.incrementDownload();

    res.json({
      success: true,
      message: 'Download tracked',
      downloadCount: newsletter.downloadCount
    });

  } catch (error) {
    console.error('Track download error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error tracking download'
    });
  }
});

// @route   GET /api/newsletters/stats/overview
// @desc    Get newsletter statistics
// @access  Private (Admin only)
router.get('/stats/overview', auth, async (req, res) => {
  try {
    const [
      totalNewsletters,
      activeNewsletters,
      totalDownloads
    ] = await Promise.all([
      Newsletter.countDocuments({}),
      Newsletter.countDocuments({ isActive: true }),
      Newsletter.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: null, total: { $sum: '$downloadCount' } } }
      ])
    ]);

    const stats = {
      totalNewsletters,
      activeNewsletters,
      totalDownloads: totalDownloads[0]?.total || 0,
      inactiveNewsletters: totalNewsletters - activeNewsletters
    };

    res.json({
      success: true,
      stats
    });

  } catch (error) {
    console.error('Get newsletter stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching statistics'
    });
  }
});

module.exports = router;