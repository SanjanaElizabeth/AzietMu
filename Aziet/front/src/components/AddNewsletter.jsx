import React, { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  Button,
  MenuItem,
  Typography,
  CircularProgress,
} from '@mui/material';
import { newsletterAPI } from '../services/api';

const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const AddNewsletter = () => {
  // Pre-fill with current month and year
  const currentDate = new Date();
  const [formData, setFormData] = useState({
    month: months[currentDate.getMonth()],
    year: currentDate.getFullYear(),
    link: '',
    title: '',
    description: '',
    thumbnailUrl: ''
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'year' ? Number(value) : value
    }));
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    // Basic frontend validation
    if (!formData.month || !formData.year || !formData.link) {
      setErrorMsg('Month, Year, and Newsletter Link are required.');
      setLoading(false);
      return;
    }

    try {
      const response = await newsletterAPI.createNewsletter(formData);

      // Check response success
      if (response?.success) {
        setSuccessMsg('Newsletter created successfully!');
        setFormData({
          month: months[currentDate.getMonth()],
          year: currentDate.getFullYear(),
          link: '',
          title: '',
          description: '',
          thumbnailUrl: ''
        });
      } else {
        setErrorMsg(response?.message || 'Failed to create newsletter');
      }
    } catch (error) {
      console.error('Error creating newsletter:', error);

      // Safe access of backend errors
      const backendErrors = error?.response?.data?.errors;
      if (backendErrors) {
        setErrorMsg(backendErrors.map(err => err.msg || err.message).join(', '));
      } else if (error?.response?.data?.message) {
        setErrorMsg(error.response.data.message);
      } else {
        setErrorMsg('Failed to create newsletter');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{
        maxWidth: 500,
        mx: 'auto',
        mt: 5,
        display: 'flex',
        flexDirection: 'column',
        gap: 2
      }}
    >
      <Typography variant="h4" textAlign="center">Add Newsletter</Typography>

      <TextField
        select
        label="Month"
        name="month"
        value={formData.month}
        onChange={handleChange}
        required
      >
        {months.map(m => <MenuItem key={m} value={m}>{m}</MenuItem>)}
      </TextField>

      <TextField
        label="Year"
        name="year"
        type="number"
        value={formData.year}
        onChange={handleChange}
        required
        inputProps={{ min: 2020, max: 2030 }}
      />

      <TextField
        label="Newsletter Link"
        name="link"
        type="url"
        value={formData.link}
        onChange={handleChange}
        required
      />

      <TextField
        label="Title"
        name="title"
        value={formData.title}
        onChange={handleChange}
        inputProps={{ maxLength: 100 }}
      />

      <TextField
        label="Description (Optional)"
        name="description"
        value={formData.description}
        onChange={handleChange}
        multiline
        rows={3}
        inputProps={{ maxLength: 500 }}
      />

      <TextField
        label="Thumbnail URL"
        name="thumbnailUrl"
        type="url"
        value={formData.thumbnailUrl}
        onChange={handleChange}
      />

      {errorMsg && <Typography color="error">{errorMsg}</Typography>}
      {successMsg && <Typography color="success.main">{successMsg}</Typography>}

      <Button
        type="submit"
        variant="contained"
        color="primary"
        disabled={loading}
      >
        {loading ? <CircularProgress size={24} /> : 'Add Newsletter'}
      </Button>
    </Box>
  );
};

export default AddNewsletter;
