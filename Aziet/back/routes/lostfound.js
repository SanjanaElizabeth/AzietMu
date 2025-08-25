const express = require('express');
const router = express.Router();
const LostFound = require('../models/LostFound');

// Get all lost/found items with optional filters
router.get('/', async (req, res) => {
  try {
    const { type, category, limit, recent } = req.query;
    let query = {};
    
    // Filter by type (lost/found)
    if (type && ['lost', 'found'].includes(type)) {
      query.type = type;
    }
    
    // Filter by category
    if (category) {
      query.category = category;
    }
    
    let itemsQuery = LostFound.find(query).sort({ createdAt: -1 });
    
    // Limit results if specified
    if (limit) {
      itemsQuery = itemsQuery.limit(parseInt(limit));
    }
    
    const items = await itemsQuery;
    
    if (recent === 'true') {
      // Return recent items separated by type
      const recentLost = items.filter(item => item.type === 'lost').slice(0, parseInt(limit) || 6);
      const recentFound = items.filter(item => item.type === 'found').slice(0, parseInt(limit) || 6);
      
      res.json({
        success: true,
        recentLost,
        recentFound
      });
    } else {
      res.json({
        success: true,
        items
      });
    }
  } catch (error) {
    console.error('Error fetching lost/found items:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch items',
      error: error.message
    });
  }
});

// Get recent items (separate endpoint)
router.get('/recent', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 6;
    
    const recentLost = await LostFound.find({ type: 'lost' })
      .sort({ createdAt: -1 })
      .limit(limit);
    
    const recentFound = await LostFound.find({ type: 'found' })
      .sort({ createdAt: -1 })
      .limit(limit);
    
    res.json({
      success: true,
      recentLost,
      recentFound
    });
  } catch (error) {
    console.error('Error fetching recent items:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch recent items',
      error: error.message
    });
  }
});

// Get single item by ID
router.get('/:id', async (req, res) => {
  try {
    const item = await LostFound.findById(req.params.id);
    
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }
    
    res.json({
      success: true,
      item
    });
  } catch (error) {
    console.error('Error fetching item:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch item',
      error: error.message
    });
  }
});

// Create new lost/found item
router.post('/', async (req, res) => {
  try {
    const {
      type,
      title,
      description,
      category,
      location,
      dateIncident,
      contactInfo,
      reward
    } = req.body;
    
    // Validation
    if (!type || !['lost', 'found'].includes(type)) {
      return res.status(400).json({
        success: false,
        message: 'Type must be either "lost" or "found"'
      });
    }
    
    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Title is required'
      });
    }
    
    if (!description || !description.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Description is required'
      });
    }
    
    if (!category) {
      return res.status(400).json({
        success: false,
        message: 'Category is required'
      });
    }
    
    if (!location || !location.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Location is required'
      });
    }
    
    if (!dateIncident) {
      return res.status(400).json({
        success: false,
        message: 'Date of incident is required'
      });
    }
    
    if (!contactInfo || !contactInfo.name || !contactInfo.email || !contactInfo.phone) {
      return res.status(400).json({
        success: false,
        message: 'Complete contact information is required'
      });
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(contactInfo.email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address'
      });
    }
    
    // Phone validation
    const phoneRegex = /^[\+]?[0-9\s\-\(\)]{10,}$/;
    if (!phoneRegex.test(contactInfo.phone.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Phone number must be at least 10 digits and contain only numbers, spaces, dashes, parentheses, or plus sign'
      });
    }
    
    // Valid categories
    const validCategories = ['Electronics', 'Books', 'Clothing', 'Accessories', 'Documents', 'Keys', 'Bags', 'Stationery', 'Sports Equipment', 'Other'];
    if (!validCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        message: 'Please select a valid category'
      });
    }
    
    // Create new item
    const newItem = new LostFound({
      type,
      title: title.trim(),
      description: description.trim(),
      category,
      location: location.trim(),
      dateIncident: new Date(dateIncident),
      contactInfo: {
        name: contactInfo.name.trim(),
        email: contactInfo.email.trim().toLowerCase(),
        phone: contactInfo.phone.trim()
      },
      reward: reward ? reward.trim() : ''
    });
    
    const savedItem = await newItem.save();
    
    res.status(201).json({
      success: true,
      message: 'Item reported successfully',
      item: savedItem
    });
    
  } catch (error) {
    console.error('Error creating lost/found item:', error);
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        error: error.message
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to create item',
      error: error.message
    });
  }
});

// Update lost/found item
router.put('/:id', async (req, res) => {
  try {
    const item = await LostFound.findById(req.params.id);
    
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }
    
    // Update item
    const updatedItem = await LostFound.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    res.json({
      success: true,
      message: 'Item updated successfully',
      item: updatedItem
    });
    
  } catch (error) {
    console.error('Error updating item:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update item',
      error: error.message
    });
  }
});

// Delete lost/found item
router.delete('/:id', async (req, res) => {
  try {
    const item = await LostFound.findById(req.params.id);
    
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }
    
    await LostFound.findByIdAndDelete(req.params.id);
    
    res.json({
      success: true,
      message: 'Item deleted successfully'
    });
    
  } catch (error) {
    console.error('Error deleting item:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete item',
      error: error.message
    });
  }
});

module.exports = router;