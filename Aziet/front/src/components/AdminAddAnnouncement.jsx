import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Card,
  CardMedia,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import Navbar from '../components/Navbar';
import { announcementAPI, authAPI } from '../services/api';

const AdminAddAnnouncement = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    heading: '',
    description: '',
    posterImage: '',
    category: '',
    priority: 'normal',
    targetAudience: 'all',
    validUntil: dayjs().add(7, 'day'),
    tags: '',
  });
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState('');

  const categories = [
    'Academic', 'Events', 'Sports', 'Cultural', 'Technical', 
    'Placement', 'Admission', 'Examination', 'Holiday', 
    'General', 'Emergency', 'Workshop', 'Competition', 'Other'
  ];

  const priorities = [
    { value: 'low', label: 'Low', color: '#96CEB4' },
    { value: 'normal', label: 'Normal', color: '#4ECDC4' },
    { value: 'high', label: 'High', color: '#FECA57' },
    { value: 'urgent', label: 'Urgent', color: '#FF6B35' },
  ];

  const targetAudiences = [
    'all', 'students', 'faculty', 'staff', 'alumni', 'parents'
  ];

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('adminToken');
      if (!token) {
        navigate('/login');
        return;
      }

      try {
        await authAPI.verifyToken();
      } catch (error) {
        localStorage.removeItem('adminToken');
        navigate('/login');
      }
    };

    checkAuth();
  }, [navigate]);

  useEffect(() => {
    // Update image preview when URL changes
    if (formData.posterImage && isValidImageUrl(formData.posterImage)) {
      setImagePreview(formData.posterImage);
    } else {
      setImagePreview('');
    }
  }, [formData.posterImage]);

  const isValidImageUrl = (url) => {
    return /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i.test(url);
  };

  const handleInputChange = (field) => (event) => {
    const value = event.target.value;
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    if (error) setError('');
  };

  const handleDateChange = (newDate) => {
    setFormData(prev => ({
      ...prev,
      validUntil: newDate
    }));
    
    if (error) setError('');
  };

  const validateForm = () => {
    const errors = [];
    
    if (!formData.heading?.trim()) errors.push('Announcement heading is required');
    if (!formData.description?.trim()) errors.push('Description is required');
    if (!formData.posterImage?.trim()) errors.push('Poster image URL is required');
    if (!formData.category) errors.push('Category is required');
    if (!formData.validUntil) errors.push('Valid until date is required');
    
    // Validate image URL
    if (formData.posterImage && !isValidImageUrl(formData.posterImage)) {
      errors.push('Please enter a valid image URL (jpg, jpeg, png, gif, webp)');
    }
    
    // Validate date is in the future
    if (formData.validUntil && formData.validUntil.isBefore(dayjs(), 'day')) {
      errors.push('Valid until date must be in the future');
    }
    
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess(false);
    setError('');
    setLoading(true);
    
    // Validate form
    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      setError(validationErrors.join('. '));
      setLoading(false);
      return;
    }
    
    try {
      const submitData = {
        ...formData,
        tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag) : []
      };

      const response = await announcementAPI.createAnnouncement(submitData);
      
      if (response.success) {
        setSuccess(true);
        
        // Reset form
        setFormData({
          heading: '',
          description: '',
          posterImage: '',
          category: '',
          priority: 'normal',
          targetAudience: 'all',
          validUntil: dayjs().add(7, 'day'),
          tags: '',
        });
        
        setTimeout(() => {
          navigate('/manageann');
        }, 2000);
      } else {
        setError(response.message || 'Failed to create announcement');
      }
    } catch (error) {
      console.error('Error creating announcement:', error);
      
      let errorMessage = 'Failed to create announcement';
      
      if (error.response?.data?.errors) {
        const validationErrors = error.response.data.errors
          .map(err => err.message || err)
          .join('. ');
        errorMessage = validationErrors;
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await authAPI.logout();
      navigate('/');
    } catch (error) {
      console.error('Logout error:', error);
      navigate('/');
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#FFF8E7' }}>
      
      
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Grid container spacing={4}>
          {/* Form Section */}
          <Grid item xs={12} md={8}>
            <Paper 
              elevation={8}
              sx={{ 
                p: 4,
                borderRadius: '25px',
                background: 'linear-gradient(135deg, #FFFFFF 0%, #F8F9FA 100%)',
                border: '3px solid #FF6B35',
                transform: 'rotate(-0.5deg)',
              }}
            >
              <Box textAlign="center" mb={4}>
                <Typography 
                  variant="h3" 
                  component="h1" 
                  sx={{ 
                    color: '#FF6B35',
                    textShadow: '2px 2px 4px rgba(0,0,0,0.2)',
                    mb: 2,
                    transform: 'rotate(0.5deg)',
                  }}
                >
                  📢 Add New Announcement
                </Typography>
                <Typography 
                  variant="body1" 
                  sx={{ 
                    color: '#4ECDC4',
                    fontStyle: 'italic',
                  }}
                >
                  Create a new announcement for the college community
                </Typography>
              </Box>

              {success && (
                <Alert 
                  severity="success" 
                  sx={{ mb: 3, borderRadius: '15px' }}
                >
                  Announcement created successfully! Redirecting to management page...
                </Alert>
              )}

              {error && (
                <Alert 
                  severity="error" 
                  sx={{ mb: 3, borderRadius: '15px' }}
                >
                  {error}
                </Alert>
              )}

              <form onSubmit={handleSubmit}>
                <Grid container spacing={3}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Announcement Heading"
                      value={formData.heading}
                      onChange={handleInputChange('heading')}
                      required
                      placeholder="Enter a catchy headline for your announcement"
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: '15px',
                          '&:hover fieldset': { borderColor: '#4ECDC4' },
                          '&.Mui-focused fieldset': { borderColor: '#FF6B35' },
                        },
                      }}
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Description"
                      multiline
                      rows={4}
                      value={formData.description}
                      onChange={handleInputChange('description')}
                      required
                      placeholder="Provide detailed information about the announcement"
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: '15px',
                          '&:hover fieldset': { borderColor: '#4ECDC4' },
                          '&.Mui-focused fieldset': { borderColor: '#FF6B35' },
                        },
                      }}
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Poster Image URL"
                      value={formData.posterImage}
                      onChange={handleInputChange('posterImage')}
                      required
                      placeholder="https://example.com/image.jpg"
                      helperText="Enter a direct link to an image (jpg, jpeg, png, gif, webp)"
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: '15px',
                          '&:hover fieldset': { borderColor: '#4ECDC4' },
                          '&.Mui-focused fieldset': { borderColor: '#FF6B35' },
                        },
                      }}
                    />
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth required>
                      <InputLabel>Category</InputLabel>
                      <Select
                        value={formData.category}
                        onChange={handleInputChange('category')}
                        sx={{ borderRadius: '15px' }}
                      >
                        {categories.map(category => (
                          <MenuItem key={category} value={category}>{category}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                      <InputLabel>Priority</InputLabel>
                      <Select
                        value={formData.priority}
                        onChange={handleInputChange('priority')}
                        sx={{ borderRadius: '15px' }}
                      >
                        {priorities.map(priority => (
                          <MenuItem key={priority.value} value={priority.value}>
                            <Box display="flex" alignItems="center" gap={1}>
                              <Box
                                sx={{
                                  width: 12,
                                  height: 12,
                                  borderRadius: '50%',
                                  backgroundColor: priority.color,
                                }}
                              />
                              {priority.label}
                            </Box>
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                      <InputLabel>Target Audience</InputLabel>
                      <Select
                        value={formData.targetAudience}
                        onChange={handleInputChange('targetAudience')}
                        sx={{ borderRadius: '15px' }}
                      >
                        {targetAudiences.map(audience => (
                          <MenuItem key={audience} value={audience}>
                            {audience.charAt(0).toUpperCase() + audience.slice(1)}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <DatePicker
                      label="Valid Until"
                      value={formData.validUntil}
                      onChange={handleDateChange}
                      minDate={dayjs().add(1, 'day')}
                      sx={{
                        width: '100%',
                        '& .MuiOutlinedInput-root': {
                          borderRadius: '15px',
                          '&:hover fieldset': { borderColor: '#4ECDC4' },
                          '&.Mui-focused fieldset': { borderColor: '#FF6B35' },
                        },
                      }}
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Tags (comma separated)"
                      value={formData.tags}
                      onChange={handleInputChange('tags')}
                      placeholder="important, deadline, registration, urgent"
                      helperText="Add relevant tags separated by commas"
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: '15px',
                          '&:hover fieldset': { borderColor: '#4ECDC4' },
                          '&.Mui-focused fieldset': { borderColor: '#FF6B35' },
                        },
                      }}
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <Box display="flex" gap={2} mt={2}>
                      <Button
                        type="submit"
                        variant="contained"
                        fullWidth
                        disabled={loading}
                        sx={{
                          borderRadius: '20px',
                          backgroundColor: '#FF6B35',
                          fontSize: '1.1rem',
                          fontWeight: 'bold',
                          '&:hover': {
                            backgroundColor: '#E55A2B',
                            transform: 'scale(1.02)',
                          },
                          '&:disabled': { backgroundColor: '#CCCCCC' },
                          transition: 'all 0.3s ease-in-out',
                        }}
                      >
                        {loading ? 'Creating Announcement...' : 'Create Announcement 📢'}
                      </Button>
                      
                      <Button
                        variant="outlined"
                        fullWidth
                        onClick={() => navigate('/admin/announcements')}
                        disabled={loading}
                        sx={{
                          borderRadius: '20px',
                          borderColor: '#4ECDC4',
                          color: '#4ECDC4',
                          fontSize: '1.1rem',
                          fontWeight: 'bold',
                          '&:hover': {
                            backgroundColor: '#4ECDC4',
                            color: 'white',
                            transform: 'scale(1.02)',
                          },
                          transition: 'all 0.3s ease-in-out',
                        }}
                      >
                        Cancel
                      </Button>
                    </Box>
                  </Grid>
                </Grid>
              </form>
            </Paper>
          </Grid>

          {/* Preview Section */}
          <Grid item xs={12} md={4}>
            <Paper
              elevation={6}
              sx={{
                p: 3,
                borderRadius: '25px',
                border: '3px solid #4ECDC4',
                transform: 'rotate(1deg)',
                position: 'sticky',
                top: 100,
              }}
            >
              <Typography
                variant="h5"
                sx={{
                  color: '#4ECDC4',
                  fontWeight: 'bold',
                  mb: 3,
                  textAlign: 'center',
                }}
              >
                📱 Preview
              </Typography>

              {/* Preview Card */}
              <Card
                sx={{
                  borderRadius: '20px',
                  border: '2px solid #FF6B35',
                  transform: 'rotate(-1deg)',
                }}
              >
                {imagePreview && (
                  <CardMedia
                    component="img"
                    height="150"
                    image={imagePreview}
                    alt="Preview"
                    sx={{ borderRadius: '18px 18px 0 0' }}
                    onError={() => setImagePreview('')}
                  />
                )}
                
                <Box sx={{ p: 2 }}>
                  <Typography
                    variant="h6"
                    sx={{
                      color: '#FF6B35',
                      fontWeight: 'bold',
                      mb: 1,
                      minHeight: '1.5rem',
                    }}
                  >
                    {formData.heading || 'Announcement Title'}
                  </Typography>
                  
                  <Typography
                    variant="body2"
                    sx={{
                      color: '#666',
                      mb: 2,
                      minHeight: '3rem',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical',
                    }}
                  >
                    {formData.description || 'Announcement description will appear here...'}
                  </Typography>
                  
                  <Box display="flex" gap={1} flexWrap="wrap">
                    {formData.category && (
                      <Box
                        sx={{
                          backgroundColor: '#4ECDC4',
                          color: 'white',
                          padding: '2px 8px',
                          borderRadius: '10px',
                          fontSize: '0.75rem',
                          fontWeight: 'bold',
                        }}
                      >
                        {formData.category}
                      </Box>
                    )}
                    {formData.priority !== 'normal' && (
                      <Box
                        sx={{
                          backgroundColor: priorities.find(p => p.value === formData.priority)?.color,
                          color: 'white',
                          padding: '2px 8px',
                          borderRadius: '10px',
                          fontSize: '0.75rem',
                          fontWeight: 'bold',
                        }}
                      >
                        {formData.priority.toUpperCase()}
                      </Box>
                    )}
                  </Box>
                </Box>
              </Card>

              <Box mt={2}>
                <Typography variant="caption" color="textSecondary">
                  💡 This is how your announcement will appear to users
                </Typography>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default AdminAddAnnouncement;