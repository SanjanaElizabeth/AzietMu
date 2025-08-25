import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Button,
  Grid,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Alert,
} from '@mui/material';
import { 
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  TrendingUp as StatsIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { newsletterAPI } from '../services/api';
import Navbar from '../components/Navbar';

const ManageNewsletters = () => {
  const navigate = useNavigate();
  const [newsletters, setNewsletters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, newsletter: null });
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/login');
      return;
    }
    
    fetchNewsletters();
  }, [navigate]);

  const fetchNewsletters = async () => {
    try {
      setLoading(true);
      const response = await newsletterAPI.getAllNewsletters();
      
      if (response.success) {
        setNewsletters(response.newsletters);
      }
    } catch (error) {
      console.error('Error fetching newsletters:', error);
      setError('Failed to load newsletters');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      const response = await newsletterAPI.deleteNewsletter(deleteDialog.newsletter._id);
      
      if (response.success) {
        setNewsletters(prev => prev.filter(n => n._id !== deleteDialog.newsletter._id));
        setDeleteDialog({ open: false, newsletter: null });
      }
    } catch (error) {
      console.error('Error deleting newsletter:', error);
      setError('Failed to delete newsletter');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/');
  };

  const getMonthOrder = (month) => {
    const months = ['January', 'February', 'March', 'April', 'May', 'June',
                   'July', 'August', 'September', 'October', 'November', 'December'];
    return months.indexOf(month);
  };

  const sortedNewsletters = [...newsletters].sort((a, b) => {
    if (a.year !== b.year) {
      return b.year - a.year;
    }
    return getMonthOrder(b.month) - getMonthOrder(a.month);
  });

  if (loading) {
    return (
      <Box sx={{ minHeight: '100vh', backgroundColor: '#FFF8E7' }}>
        <Navbar isAdmin={true} onLogout={handleLogout} />
        <Container maxWidth="md" sx={{ py: 8, textAlign: 'center' }}>
          <CircularProgress size={60} sx={{ color: '#4ECDC4' }} />
          <Typography variant="h6" sx={{ mt: 2, color: '#FF6B35' }}>
            Loading Newsletters...
          </Typography>
        </Container>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#FFF8E7' }}>
   
      
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box textAlign="center" mb={4}>
          <Typography 
            variant="h3" 
            component="h1" 
            sx={{ 
              color: '#FF9F43',
              textShadow: '2px 2px 4px rgba(0,0,0,0.2)',
              mb: 2,
              transform: 'rotate(-1deg)',
            }}
          >
            📰 Manage Newsletters
          </Typography>
          <Typography 
            variant="h6" 
            sx={{ 
              color: '#FF6B35',
              fontStyle: 'italic',
              transform: 'rotate(0.5deg)',
            }}
          >
            Manage all newsletters
          </Typography>
        </Box>

        {error && (
          <Alert 
            severity="error" 
            sx={{ mb: 3, borderRadius: '15px' }}
            onClose={() => setError('')}
          >
            {error}
          </Alert>
        )}

        <Box display="flex" gap={2} mb={4} justifyContent="center" flexWrap="wrap">
          <Button 
            variant="contained"
            onClick={() => navigate('/newsletteradd')}
            sx={{
              borderRadius: '15px',
              backgroundColor: '#4ECDC4',
              '&:hover': {
                backgroundColor: '#3CBCB4',
              }
            }}
          >
            + Add New Newsletter
          </Button>
          
          <Button 
            variant="outlined"
            onClick={() => navigate('/admin')}
            sx={{
              borderRadius: '15px',
              borderColor: '#FF6B35',
              color: '#FF6B35',
              '&:hover': {
                backgroundColor: '#FF6B35',
                color: 'white',
              }
            }}
          >
            ← Back to Dashboard
          </Button>
        </Box>

        {sortedNewsletters.length === 0 ? (
          <Card sx={{
            borderRadius: '25px',
            border: '3px solid #E0E0E0',
            transform: 'rotate(-1deg)',
            p: 4,
            textAlign: 'center'
          }}>
            <CardContent>
              <Typography variant="h5" sx={{ color: '#666', mb: 2 }}>
                No Newsletters Found
              </Typography>
              <Typography variant="body1" sx={{ color: '#999', mb: 3 }}>
                Start by adding your first newsletter!
              </Typography>
              <Button
                variant="contained"
                onClick={() => navigate('/admin/add-newsletter')}
                sx={{
                  borderRadius: '15px',
                  backgroundColor: '#4ECDC4',
                }}
              >
                Add Newsletter
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Grid container spacing={3}>
            {sortedNewsletters.map((newsletter, index) => (
              <Grid item xs={12} sm={6} md={4} key={newsletter._id}>
                <Card
                  sx={{
                    borderRadius: '20px',
                    border: '2px solid #FF9F43',
                    transform: `rotate(${(index % 2 === 0) ? -1 : 1}deg)`,
                    transition: 'all 0.3s ease-in-out',
                    '&:hover': {
                      transform: 'rotate(0deg) scale(1.02)',
                      boxShadow: '0 8px 25px rgba(255, 159, 67, 0.3)',
                    },
                  }}
                >
                  <CardContent>
                    <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                      <Typography 
                        variant="h6" 
                        sx={{ 
                          color: '#FF6B35',
                          fontWeight: 'bold',
                        }}
                      >
                        {newsletter.displayTitle}
                      </Typography>
                      <Chip 
                        label={`${newsletter.month} ${newsletter.year}`}
                        size="small"
                        sx={{ 
                          backgroundColor: '#FF9F43',
                          color: 'white',
                        }}
                      />
                    </Box>
                    
                    {newsletter.description && (
                      <Typography variant="body2" sx={{ mb: 2, color: '#666' }}>
                        {newsletter.description.substring(0, 100)}
                        {newsletter.description.length > 100 ? '...' : ''}
                      </Typography>
                    )}
                    
                    <Box display="flex" alignItems="center" gap={2} mb={2}>
                      <Box display="flex" alignItems="center" gap={0.5}>
                        <StatsIcon sx={{ fontSize: 16, color: '#4ECDC4' }} />
                        <Typography variant="caption" sx={{ color: '#666' }}>
                          {newsletter.downloadCount} downloads
                        </Typography>
                      </Box>
                    </Box>
                    
                    <Box display="flex" gap={1}>
                      <Button
                        size="small"
                        startIcon={<ViewIcon />}
                        onClick={() => window.open(newsletter.link, '_blank')}
                        sx={{
                          borderRadius: '10px',
                          color: '#4ECDC4',
                          '&:hover': { backgroundColor: '#4ECDC420' }
                        }}
                      >
                        View
                      </Button>
                      
                     
                      
                      <Button
                        size="small"
                        startIcon={<DeleteIcon />}
                        onClick={() => setDeleteDialog({ open: true, newsletter })}
                        sx={{
                          borderRadius: '10px',
                          color: '#FF6B6B',
                          '&:hover': { backgroundColor: '#FF6B6B20' }
                        }}
                      >
                        Delete
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}

        <Box textAlign="center" sx={{ 
          backgroundColor: '#FF9F43', 
          p: 3, 
          borderRadius: '20px',
          transform: 'rotate(1deg)',
          mt: 4,
        }}>
          <Typography variant="h6" sx={{ color: 'white', mb: 1 }}>
            📊 Newsletter Statistics
          </Typography>
          <Typography variant="body1" sx={{ color: 'white' }}>
            Total Newsletters: {newsletters.length} | 
            Total Downloads: {newsletters.reduce((sum, n) => sum + n.downloadCount, 0)}
          </Typography>
        </Box>
      </Container>

      {/* Delete Confirmation Dialog */}
      <Dialog 
        open={deleteDialog.open} 
        onClose={() => setDeleteDialog({ open: false, newsletter: null })}
        PaperProps={{
          sx: { 
            borderRadius: '20px',
            border: '2px solid #FF6B6B',
          }
        }}
      >
        <DialogTitle sx={{ 
          color: '#FF6B6B', 
          fontWeight: 'bold',
          textAlign: 'center',
        }}>
          ⚠️ Delete Newsletter
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ mb: 2, textAlign: 'center' }}>
            Are you sure you want to delete this newsletter?
          </Typography>
          {deleteDialog.newsletter && (
            <Box sx={{ 
              p: 2, 
              backgroundColor: '#FFF9F9', 
              borderRadius: '10px',
              border: '1px solid #FF6B6B',
            }}>
              <Typography variant="body2" sx={{ color: '#FF6B6B', textAlign: 'center' }}>
                {deleteDialog.newsletter.displayTitle}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'center', pb: 2 }}>
          <Button
            onClick={() => setDeleteDialog({ open: false, newsletter: null })}
            sx={{
              borderRadius: '10px',
              color: '#4ECDC4',
              border: '1px solid #4ECDC4',
              '&:hover': { backgroundColor: '#4ECDC420' },
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleDelete}
            sx={{
              borderRadius: '10px',
              color: 'white',
              backgroundColor: '#FF6B6B',
              '&:hover': { backgroundColor: '#FF4C4C' },
            }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ManageNewsletters;
