import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  CardMedia,
  Button,
  Chip,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  IconButton,
  Tooltip,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  PushPin as PinIcon,
  Visibility as ViewIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import Navbar from '../components/Navbar';
import { announcementAPI, authAPI } from '../services/api';

dayjs.extend(relativeTime);

const AdminAnnouncements = () => {
  const navigate = useNavigate();
  const [announcements, setAnnouncements] = useState([]);
  const [filteredAnnouncements, setFilteredAnnouncements] = useState([]);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterStatus, setFilterStatus] = useState('active');

  const categoryColors = {
    'Academic': '#FF6B35',
    'Events': '#4ECDC4',
    'Sports': '#96CEB4',
    'Cultural': '#FECA57',
    'Technical': '#54A0FF',
    'Placement': '#5F27CD',
    'Admission': '#FF9FF3',
    'Examination': '#00D2D3',
    'Holiday': '#FF6348',
    'General': '#9C88FF',
    'Emergency': '#FF4757',
    'Workshop': '#3742FA',
    'Competition': '#2ED573',
    'Other': '#747D8C'
  };

  const priorityColors = {
    'low': '#96CEB4',
    'normal': '#4ECDC4',
    'high': '#FECA57',
    'urgent': '#FF6B35'
  };

  useEffect(() => {
    checkAuth();
    fetchAnnouncements();
  }, []);

  useEffect(() => {
    filterAnnouncements();
  }, [announcements, searchTerm, filterCategory, filterStatus]);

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

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const response = await announcementAPI.getAllAnnouncements({ 
        limit: 100,
        sort: 'priority'
      });
      if (response.success) {
        // Include expired announcements for admin view
        const allAnnouncements = response.announcements;
        setAnnouncements(allAnnouncements);
      }
    } catch (error) {
      console.error('Error fetching announcements:', error);
    }
    setLoading(false);
  };

  const filterAnnouncements = () => {
    let filtered = [...announcements];

    if (filterCategory) {
      filtered = filtered.filter(ann => ann.category === filterCategory);
    }

    if (filterStatus === 'active') {
      const now = new Date();
      filtered = filtered.filter(ann => 
        new Date(ann.validUntil) >= now && ann.isActive
      );
    } else if (filterStatus === 'expired') {
      const now = new Date();
      filtered = filtered.filter(ann => 
        new Date(ann.validUntil) < now || !ann.isActive
      );
    } else if (filterStatus === 'pinned') {
      filtered = filtered.filter(ann => ann.isPinned);
    }

    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(ann => 
        ann.heading.toLowerCase().includes(search) ||
        ann.description.toLowerCase().includes(search)
      );
    }

    setFilteredAnnouncements(filtered);
  };

  const handleTogglePin = async (announcement) => {
    try {
      const response = await announcementAPI.togglePin(announcement._id);
      if (response.success) {
        fetchAnnouncements();
      }
    } catch (error) {
      console.error('Error toggling pin:', error);
    }
  };

  const handleDelete = async () => {
    if (!selectedAnnouncement) return;
    
    setLoading(true);
    try {
      const response = await announcementAPI.deleteAnnouncement(selectedAnnouncement._id);
      if (response.success) {
        fetchAnnouncements();
        setDeleteDialogOpen(false);
        setSelectedAnnouncement(null);
      }
    } catch (error) {
      console.error('Error deleting announcement:', error);
    }
    setLoading(false);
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

  const getDaysRemaining = (validUntil) => {
    const days = dayjs(validUntil).diff(dayjs(), 'day');
    if (days < 0) return 'Expired';
    if (days === 0) return 'Expires today';
    if (days === 1) return '1 day left';
    return `${days} days left`;
  };

  const isExpired = (validUntil) => {
    return dayjs(validUntil).isBefore(dayjs());
  };

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#FFF8E7' }}>
    
      
      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Header */}
        <Box textAlign="center" mb={4}>
          <Typography 
            variant="h3" 
            component="h1" 
            sx={{ 
              color: '#FF6B35',
              textShadow: '3px 3px 6px rgba(0,0,0,0.2)',
              mb: 2,
              transform: 'rotate(-1deg)',
            }}
          >
            📢 Manage Announcements
          </Typography>
          <Typography 
            variant="h6" 
            sx={{ 
              color: '#4ECDC4',
              fontStyle: 'italic',
              transform: 'rotate(0.5deg)',
              mb: 3
            }}
          >
            Create and manage all college announcements
          </Typography>

          <Box display="flex" gap={2} justifyContent="center" flexWrap="wrap">
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => navigate('/announcementadd')}
              sx={{
                borderRadius: '20px',
                backgroundColor: '#FF6B35',
                fontSize: '1.1rem',
                fontWeight: 'bold',
                '&:hover': {
                  backgroundColor: '#E55A2B',
                  transform: 'scale(1.05)',
                },
                transition: 'all 0.3s ease-in-out',
              }}
            >
              Add New Announcement
            </Button>

            <Button
              variant="outlined"
              onClick={() => navigate('/admin')}
              sx={{
                borderRadius: '20px',
                borderColor: '#4ECDC4',
                color: '#4ECDC4',
                '&:hover': {
                  backgroundColor: '#4ECDC4',
                  color: 'white',
                },
              }}
            >
              ← Back to Dashboard
            </Button>
          </Box>
        </Box>

        {/* Filters */}
        <Box sx={{ mb: 4, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
          <FormControl sx={{ minWidth: 150 }}>
  <InputLabel id="status-filter-label">Status</InputLabel>
  <Select
    labelId="status-filter-label"
    value={filterStatus}
    onChange={(e) => setFilterStatus(e.target.value)}
    label="Status"
    sx={{ borderRadius: '15px', backgroundColor: 'white' }}
  >
    <MenuItem value="active">Active</MenuItem>
    <MenuItem value="expired">Expired</MenuItem>
    <MenuItem value="pinned">Pinned</MenuItem>
    <MenuItem value="all">All</MenuItem>
  </Select>
</FormControl>


          <FormControl sx={{ minWidth: 200 }}>
            <InputLabel>Category</InputLabel>
            <Select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              sx={{ borderRadius: '15px', backgroundColor: 'white' }}
            >
              <MenuItem value="">All Categories</MenuItem>
              {Object.keys(categoryColors).map(category => (
                <MenuItem key={category} value={category}>{category}</MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            placeholder="Search announcements..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: <SearchIcon sx={{ mr: 1, color: '#666' }} />
            }}
            sx={{
              flex: 1,
              minWidth: 300,
              backgroundColor: 'white',
              '& .MuiOutlinedInput-root': {
                borderRadius: '15px',
              }
            }}
          />

          {(filterCategory || searchTerm || filterStatus !== 'active') && (
            <Button 
              onClick={() => { 
                setFilterCategory(''); 
                setSearchTerm(''); 
                setFilterStatus('active'); 
              }}
              sx={{ borderRadius: '15px' }}
            >
              Clear Filters
            </Button>
          )}
        </Box>

        {/* Loading */}
        {loading && (
          <Box display="flex" justifyContent="center" py={4}>
            <CircularProgress sx={{ color: '#FF6B35' }} />
          </Box>
        )}

        {/* Announcements Grid */}
        <Grid container spacing={3}>
          {filteredAnnouncements.map((announcement, index) => (
            <Grid item xs={12} sm={6} md={4} key={announcement._id}>
              <Card
                sx={{
                  borderRadius: '25px',
                  border: `3px solid ${categoryColors[announcement.category] || '#4ECDC4'}`,
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  position: 'relative',
                  opacity: isExpired(announcement.validUntil) ? 0.7 : 1,
                  transform: `rotate(${index % 2 === 0 ? -1 : 1}deg)`,
                  transition: 'all 0.3s ease-in-out',
                  '&:hover': {
                    transform: 'rotate(0deg) scale(1.02)',
                    boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
                  },
                }}
              >
                {/* Pin Button */}
                <Tooltip title={announcement.isPinned ? "Unpin" : "Pin"} placement="top">
                  <IconButton
                    onClick={() => handleTogglePin(announcement)}
                    sx={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      zIndex: 2,
                      backgroundColor: 'rgba(255,255,255,0.9)',
                      color: announcement.isPinned ? '#FF6B35' : '#999',
                      '&:hover': {
                        backgroundColor: 'rgba(255,255,255,1)',
                        transform: 'scale(1.1)',
                      },
                    }}
                  >
                    <PinIcon />
                  </IconButton>
                </Tooltip>

                {/* Priority Badge */}
                {(announcement.priority === 'high' || announcement.priority === 'urgent') && (
                  <Chip
                    label={announcement.priority.toUpperCase()}
                    size="small"
                    sx={{
                      position: 'absolute',
                      top: 8,
                      left: 8,
                      zIndex: 2,
                      backgroundColor: priorityColors[announcement.priority],
                      color: 'white',
                      fontWeight: 'bold',
                    }}
                  />
                )}

                <CardMedia
                  component="img"
                  height="150"
                  image={announcement.posterImage}
                  alt={announcement.heading}
                  sx={{ borderRadius: '22px 22px 0 0' }}
                />
                
                <CardContent sx={{ flexGrow: 1, p: 2 }}>
                  <Typography 
                    variant="h6" 
                    sx={{ 
                      color: categoryColors[announcement.category],
                      fontWeight: 'bold',
                      mb: 1,
                      fontSize: '1rem',
                      lineHeight: 1.2,
                    }}
                  >
                    {announcement.heading.substring(0, 60)}
                    {announcement.heading.length > 60 && '...'}
                  </Typography>
                  
                  <Box display="flex" gap={0.5} flexWrap="wrap" mb={1}>
                    <Chip 
                      label={announcement.category} 
                      size="small"
                      sx={{ 
                        backgroundColor: categoryColors[announcement.category],
                        color: 'white',
                        fontSize: '0.7rem'
                      }}
                    />
                    <Chip 
                      label={`${announcement.viewCount} views`} 
                      size="small"
                      sx={{ backgroundColor: '#96CEB4', color: 'white', fontSize: '0.7rem' }}
                    />
                  </Box>
                  
                  <Typography 
                    variant="body2" 
                    sx={{ mb: 2, color: '#666', fontSize: '0.85rem' }}
                  >
                    {announcement.description.substring(0, 80)}
                    {announcement.description.length > 80 && '...'}
                  </Typography>
                  
                  <Typography 
                    variant="caption" 
                    sx={{ 
                      display: 'block',
                      mb: 2,
                      color: isExpired(announcement.validUntil) ? '#FF6B6B' : '#FECA57',
                      fontWeight: 'bold'
                    }}
                  >
                    {getDaysRemaining(announcement.validUntil)}
                  </Typography>

                  <Box display="flex" gap={1} justifyContent="space-between">
                    <Button
                      size="small"
                      startIcon={<ViewIcon />}
                      onClick={() => {
                        setSelectedAnnouncement(announcement);
                        setDialogOpen(true);
                      }}
                      sx={{
                        borderRadius: '15px',
                        backgroundColor: '#4ECDC4',
                        color: 'white',
                        fontSize: '0.75rem',
                        '&:hover': { backgroundColor: '#3CBCB4' }
                      }}
                    >
                      View
                    </Button>
                    
                    
                    
                    <Button
                      size="small"
                      startIcon={<DeleteIcon />}
                      onClick={() => {
                        setSelectedAnnouncement(announcement);
                        setDeleteDialogOpen(true);
                      }}
                      sx={{
                        borderRadius: '15px',
                        backgroundColor: '#FF6B6B',
                        color: 'white',
                        fontSize: '0.75rem',
                        '&:hover': { backgroundColor: '#E55555' }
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

        {/* Empty State */}
        {filteredAnnouncements.length === 0 && !loading && (
          <Box textAlign="center" py={8}>
            <Typography variant="h5" color="textSecondary" mb={2}>
              No announcements found
            </Typography>
            <Typography variant="body1" color="textSecondary" mb={3}>
              {searchTerm || filterCategory ? 'Try adjusting your filters' : 'Create your first announcement!'}
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => navigate('/admin/announcements/add')}
              sx={{
                borderRadius: '20px',
                backgroundColor: '#FF6B35',
              }}
            >
              Add New Announcement
            </Button>
          </Box>
        )}
      </Container>

      {/* View Details Dialog */}
      <Dialog 
        open={dialogOpen} 
        onClose={() => setDialogOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: '20px' } }}
      >
        {selectedAnnouncement && (
          <>
            <Box
              sx={{
                height: 200,
                backgroundImage: `url(${selectedAnnouncement.posterImage})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                borderRadius: '20px 20px 0 0',
                position: 'relative',
                display: 'flex',
                alignItems: 'flex-end',
              }}
            >
              <Box
                sx={{
                  background: 'linear-gradient(transparent, rgba(0,0,0,0.8))',
                  width: '100%',
                  p: 2,
                }}
              >
                <Typography variant="h5" sx={{ color: 'white', fontWeight: 'bold' }}>
                  {selectedAnnouncement.heading}
                </Typography>
              </Box>
            </Box>
            
            <DialogContent sx={{ p: 3 }}>
              <Box display="flex" gap={1} flexWrap="wrap" mb={2}>
                <Chip label={selectedAnnouncement.category} sx={{ backgroundColor: categoryColors[selectedAnnouncement.category], color: 'white' }} />
                <Chip label={selectedAnnouncement.priority.toUpperCase()} sx={{ backgroundColor: priorityColors[selectedAnnouncement.priority], color: 'white' }} />
                <Chip label={`${selectedAnnouncement.viewCount} views`} sx={{ backgroundColor: '#96CEB4', color: 'white' }} />
                {selectedAnnouncement.isPinned && <Chip icon={<PinIcon />} label="PINNED" sx={{ backgroundColor: '#FF6B35', color: 'white' }} />}
              </Box>
              
              <Typography variant="body1" paragraph>
                {selectedAnnouncement.description}
              </Typography>
              
              <Typography variant="body2" color="textSecondary">
                <strong>Published:</strong> {dayjs(selectedAnnouncement.publishedAt).format('MMMM DD, YYYY')}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                <strong>Valid until:</strong> {dayjs(selectedAnnouncement.validUntil).format('MMMM DD, YYYY')} ({getDaysRemaining(selectedAnnouncement.validUntil)})
              </Typography>
              <Typography variant="body2" color="textSecondary">
                <strong>Author:</strong> {selectedAnnouncement.author.name}
              </Typography>
            </DialogContent>
            <DialogActions sx={{ p: 2 }}>
              <Button onClick={() => setDialogOpen(false)} sx={{ borderRadius: '15px' }}>
                Close
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog 
        open={deleteDialogOpen} 
        onClose={() => setDeleteDialogOpen(false)}
        PaperProps={{ sx: { borderRadius: '20px' } }}
      >
        <DialogTitle sx={{ color: '#FF6B35', fontWeight: 'bold' }}>
          Delete Announcement
        </DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete "{selectedAnnouncement?.heading}"? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button 
            onClick={() => setDeleteDialogOpen(false)}
            sx={{ borderRadius: '15px' }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleDelete}
            variant="contained"
            disabled={loading}
            sx={{ 
              borderRadius: '15px',
              backgroundColor: '#FF6B35'
            }}
          >
            {loading ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminAnnouncements;