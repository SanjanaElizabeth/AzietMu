import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Button,
  Tabs,
  Tab,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Chip,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
} from '@mui/material';
import { lostFoundAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';

const Lost = () => {
  const navigate = useNavigate();
  const [tab, setTab] = useState(0);
  const [items, setItems] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [newItem, setNewItem] = useState({
    type: 'lost',
    title: '',
    description: '',
    category: '',
    location: '',
    dateIncident: '',
    contactInfo: { name: '', email: '', phone: '' },
    reward: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // ✅ Fetch items on load
  useEffect(() => {
    const fetchItems = async () => {
      try {
        const data = await lostFoundAPI.getAllItems();
        if (data.success) {
          setItems(data.items); // backend returns { success, items }
        }
      } catch (err) {
        console.error('Error fetching items:', err);
        setError('Failed to load items');
      }
    };
    fetchItems();
  }, []);

  // ✅ Handle form field change
  const handleChange = (e) => {
    const { name, value } = e.target;
    if (['name', 'email', 'phone'].includes(name)) {
      setNewItem({
        ...newItem,
        contactInfo: { ...newItem.contactInfo, [name]: value },
      });
    } else {
      setNewItem({ ...newItem, [name]: value });
    }
  };

  // ✅ Validate form data
  const validateForm = () => {
    const errors = [];
    
    if (!newItem.title.trim()) errors.push('Title is required');
    if (!newItem.description.trim()) errors.push('Description is required');
    if (!newItem.category) errors.push('Category is required');
    if (!newItem.location.trim()) errors.push('Location is required');
    if (!newItem.dateIncident) errors.push('Date of incident is required');
    if (!newItem.contactInfo.name.trim()) errors.push('Contact name is required');
    if (!newItem.contactInfo.email.trim()) errors.push('Contact email is required');
    if (!newItem.contactInfo.phone.trim()) errors.push('Contact phone is required');
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (newItem.contactInfo.email && !emailRegex.test(newItem.contactInfo.email)) {
      errors.push('Please enter a valid email address');
    }
    
    // Phone validation to match backend regex: /^[\+]?[0-9\s\-\(\)]{10,}$/
    const phoneRegex = /^[\+]?[0-9\s\-\(\)]{10,}$/;
    if (newItem.contactInfo.phone && !phoneRegex.test(newItem.contactInfo.phone.trim())) {
      errors.push('Phone number must be at least 10 digits and contain only numbers, spaces, dashes, parentheses, or plus sign');
    }
    
    // Category validation
    const validCategories = ['Electronics', 'Books', 'Clothing', 'Accessories', 'Documents', 'Keys', 'Bags', 'Stationery', 'Sports Equipment', 'Other'];
    if (newItem.category && !validCategories.includes(newItem.category)) {
      errors.push('Please select a valid category');
    }
    
    return errors;
  };

  // ✅ Handle submit new lost/found report
  const handleReportSubmit = async () => {
    setError('');
    setSuccess('');
    
    // Validate form
    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      setError(validationErrors.join(', '));
      return;
    }
    
    setLoading(true);
    
    try {
      // Clean up the data before sending
      const itemToSubmit = {
        ...newItem,
        title: newItem.title.trim(),
        description: newItem.description.trim(),
        category: newItem.category.trim(),
        location: newItem.location.trim(),
        contactInfo: {
          name: newItem.contactInfo.name.trim(),
          email: newItem.contactInfo.email.trim().toLowerCase(),
          phone: newItem.contactInfo.phone.trim(),
        },
        reward: newItem.reward.trim(),
      };
      
      // Log the data being sent for debugging
      console.log('Submitting item:', itemToSubmit);
      
      const res = await lostFoundAPI.createItem(itemToSubmit);
      
      if (res.success) {
        setItems((prev) => [...prev, res.item]);
        setSuccess('Report submitted successfully!');
        setError('');
        setOpenDialog(false);
        // Reset form
        setNewItem({
          type: 'lost',
          title: '',
          description: '',
          category: '',
          location: '',
          dateIncident: '',
          contactInfo: { name: '', email: '', phone: '' },
          reward: '',
        });
      } else {
        setError(res.message || 'Failed to submit report');
      }
    } catch (err) {
      console.error('Error submitting report:', err);
      
      // More detailed error handling
      if (err.response) {
        // Server responded with error status
        const errorMessage = err.response.data?.message || err.response.data?.error || 'Server error occurred';
        console.log('Server error response:', err.response.data);
        setError(`Server Error: ${errorMessage}`);
      } else if (err.request) {
        // Request was made but no response received
        setError('No response from server. Please check your connection.');
      } else {
        // Something else happened
        setError('An unexpected error occurred');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDialogClose = () => {
    setOpenDialog(false);
    setError('');
    setSuccess('');
  };

  return (
    <Container>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Lost and Found</Typography>
        <Button variant="contained" onClick={() => setOpenDialog(true)}>
          Report Item
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

      <Tabs value={tab} onChange={(e, val) => setTab(val)}>
        <Tab label="Lost Items" />
        <Tab label="Found Items" />
      </Tabs>

      <Grid container spacing={2} mt={2}>
        {items
          .filter((item) => (tab === 0 ? item.type === 'lost' : item.type === 'found'))
          .map((item) => (
            <Grid item xs={12} sm={6} md={4} key={item._id}>
              <Card>
                <CardContent>
                  <Typography variant="h6">{item.title}</Typography>
                  <Typography variant="body2">{item.description}</Typography>
                  <Chip label={item.category} sx={{ mt: 1 }} />
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    Location: {item.location}
                  </Typography>
                  <Typography variant="body2">Date: {new Date(item.dateIncident).toDateString()}</Typography>
                  <Typography variant="body2">Contact: {item.contactInfo?.name}</Typography>
                  <Typography variant="body2">Phone: {item.contactInfo?.phone}</Typography>
                  {item.reward && (
                    <Typography variant="body2" sx={{ color: 'green', fontWeight: 'bold' }}>
                      Reward: {item.reward}
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
      </Grid>

      {/* Report Dialog */}
      <Dialog open={openDialog} onClose={handleDialogClose} maxWidth="sm" fullWidth>
        <DialogTitle>Report Lost/Found Item</DialogTitle>
        <DialogContent>
          <FormControl fullWidth margin="normal">
            <InputLabel>Type</InputLabel>
            <Select name="type" value={newItem.type} onChange={handleChange}>
              <MenuItem value="lost">Lost</MenuItem>
              <MenuItem value="found">Found</MenuItem>
            </Select>
          </FormControl>

          <TextField 
            margin="normal" 
            label="Title *" 
            name="title" 
            value={newItem.title} 
            onChange={handleChange} 
            fullWidth 
            required
          />
          
          <TextField 
            margin="normal" 
            label="Description *" 
            name="description" 
            value={newItem.description} 
            onChange={handleChange} 
            fullWidth 
            multiline 
            rows={3} 
            required
          />
          
          <FormControl fullWidth margin="normal" required>
            <InputLabel>Category *</InputLabel>
            <Select 
              name="category" 
              value={newItem.category} 
              onChange={handleChange}
              required
            >
              <MenuItem value="">Select a category</MenuItem>
              <MenuItem value="Electronics">Electronics</MenuItem>
              <MenuItem value="Books">Books</MenuItem>
              <MenuItem value="Clothing">Clothing</MenuItem>
              <MenuItem value="Accessories">Accessories</MenuItem>
              <MenuItem value="Documents">Documents</MenuItem>
              <MenuItem value="Keys">Keys</MenuItem>
              <MenuItem value="Bags">Bags</MenuItem>
              <MenuItem value="Stationery">Stationery</MenuItem>
              <MenuItem value="Sports Equipment">Sports Equipment</MenuItem>
              <MenuItem value="Other">Other</MenuItem>
            </Select>
          </FormControl>
          
          <TextField 
            margin="normal" 
            label="Location *" 
            name="location" 
            value={newItem.location} 
            onChange={handleChange} 
            fullWidth 
            required
          />
          
          <TextField 
            margin="normal" 
            type="date" 
            label="Date of Incident *" 
            name="dateIncident" 
            value={newItem.dateIncident} 
            onChange={handleChange} 
            InputLabelProps={{ shrink: true }} 
            fullWidth 
            required
          />

          <Typography variant="subtitle1" mt={2} mb={1}>Contact Information</Typography>
          
          <TextField 
            margin="normal" 
            label="Name *" 
            name="name" 
            value={newItem.contactInfo.name} 
            onChange={handleChange} 
            fullWidth 
            required
          />
          
          <TextField 
            margin="normal" 
            label="Email *" 
            name="email" 
            type="email"
            value={newItem.contactInfo.email} 
            onChange={handleChange} 
            fullWidth 
            required
          />
          
          <TextField 
            margin="normal" 
            label="Phone *" 
            name="phone" 
            value={newItem.contactInfo.phone} 
            onChange={handleChange} 
            fullWidth 
            required
            placeholder="e.g., +1234567890 or 123-456-7890"
            helperText="Include country code if international"
          />
          
          <TextField 
            margin="normal" 
            label="Reward (Optional)" 
            name="reward" 
            value={newItem.reward} 
            onChange={handleChange} 
            fullWidth 
            placeholder="e.g., $50 reward"
          />
        </DialogContent>

        <DialogActions>
          <Button onClick={handleDialogClose} disabled={loading}>Cancel</Button>
          <Button 
            variant="contained" 
            onClick={handleReportSubmit} 
            disabled={loading}
          >
            {loading ? 'Submitting...' : 'Submit'}
          </Button>
        </DialogActions>
      </Dialog>
       <Button 
                  variant="outlined"
                  onClick={() => navigate('/')}
                  sx={{
                    borderRadius: '20px',
                    borderColor: '#4ECDC4',
                    color: '#4ECDC4',
                    fontSize: '1.1rem',
                    fontWeight: 'bold',
                    px: 4,
                    py: 1.5,
                    '&:hover': {
                      backgroundColor: '#4ECDC4',
                      color: 'white',
                      transform: 'scale(1.05)',
                    },
                    transition: 'all 0.3s ease-in-out',
                  }}
                >
                  ← Back to Home
                </Button>
    </Container>
  );
};

export default Lost;