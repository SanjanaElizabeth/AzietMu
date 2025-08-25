import React, { useState, useEffect } from 'react';
import { ArrowBack as ArrowBackIcon } from '@mui/icons-material';
import {
  Container, Typography, Box, Card, CardContent, CardMedia, Button, Chip,
  FormControl, InputLabel, Select, MenuItem, TextField, Grid, Dialog,
  DialogTitle, DialogContent, DialogActions, Fab, Tooltip, Alert,
  CircularProgress, AppBar, Toolbar, IconButton,
} from '@mui/material';
import {
  Search as SearchIcon, Add as AddIcon, PushPin as PinIcon,
  Visibility as ViewIcon, CalendarToday as CalendarIcon,
  Person as PersonIcon, Category as CategoryIcon, PriorityHigh as PriorityIcon,
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import Navbar from '../components/Navbar';
import { announcementAPI, authAPI } from '../services/api';

dayjs.extend(relativeTime);

const categoryColors = {
  'Academic': '#FF6B35', 'Events': '#4ECDC4', 'Sports': '#96CEB4', 'Cultural': '#FECA57',
  'Technical': '#54A0FF', 'Placement': '#5F27CD', 'Admission': '#FF9FF3', 'Examination': '#00D2D3',
  'Holiday': '#FF6348', 'General': '#9C88FF', 'Emergency': '#FF4757', 'Workshop': '#3742FA',
  'Competition': '#2ED573', 'Other': '#747D8C'
};

const priorityColors = { 'low': '#96CEB4', 'normal': '#4ECDC4', 'high': '#FECA57', 'urgent': '#FF6B35' };

const Announcements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [filteredAnnouncements, setFilteredAnnouncements] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [addForm, setAddForm] = useState({
    heading: '', description: '', posterImage: '', category: '', priority: 'normal',
    targetAudience: 'all', validUntil: dayjs().add(7, 'day'), tags: '',
  });
  const [addError, setAddError] = useState('');
  const [addSuccess, setAddSuccess] = useState(false);

  const navigate = useNavigate();
  const handleBack = () => navigate('/');

  useEffect(() => {
    checkAdmin();
    fetchAnnouncements();
    fetchCategories();
  }, []);

  useEffect(() => {
    let filtered = [...announcements];
    if (selectedCategory) filtered = filtered.filter(a => a.category === selectedCategory);
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(a => 
        a.heading.toLowerCase().includes(search) ||
        a.description.toLowerCase().includes(search) ||
        (a.tags && a.tags.some(tag => tag.toLowerCase().includes(search)))
      );
    }
    setFilteredAnnouncements(filtered);
  }, [announcements, selectedCategory, searchTerm]);

  const checkAdmin = async () => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      try {
        await authAPI.verifyToken();
        setIsAdmin(true);
      } catch { setIsAdmin(false); }
    }
  };

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const response = await announcementAPI.getAllAnnouncements({ limit: 50, sort: 'priority' });
      if (response.success) setAnnouncements(response.announcements);
    } catch (error) {
      console.error('Error fetching announcements:', error);
    }
    setLoading(false);
  };

  const fetchCategories = async () => {
    try {
      const response = await announcementAPI.getCategories();
      if (response.success) setCategories(response.categories);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setAddError('');
    setLoading(true);

    try {
      if (!addForm.heading.trim() || !addForm.description.trim() || 
          !addForm.posterImage.trim() || !addForm.category) {
        setAddError('Please fill in all required fields');
        setLoading(false);
        return;
      }

      const formData = {
        ...addForm,
        tags: addForm.tags ? addForm.tags.split(',').map(tag => tag.trim()) : []
      };

      const response = await announcementAPI.createAnnouncement(formData);
      
      if (response.success) {
        setAddSuccess(true);
        setAddForm({
          heading: '', description: '', posterImage: '', category: '', priority: 'normal',
          targetAudience: 'all', validUntil: dayjs().add(7, 'day'), tags: '',
        });
        fetchAnnouncements();
        setTimeout(() => { setAddDialogOpen(false); setAddSuccess(false); }, 2000);
      }
    } catch (error) {
      setAddError(error.response?.data?.message || 'Failed to create announcement');
    }
    setLoading(false);
  };

  const getDaysRemaining = (validUntil) => {
    const days = dayjs(validUntil).diff(dayjs(), 'day');
    if (days <= 0) return 'Expired';
    return days === 1 ? '1 day left' : `${days} days left`;
  };

  const getCardRotation = (index) => [-2, 1, -1, 2, -1.5, 1.5][index % 6];

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#FFF8E7' }}>
      <AppBar position="sticky" sx={{ background: 'linear-gradient(45deg, #FF6B35 30%, #4ECDC4 90%)', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
        <Toolbar>
          <IconButton edge="start" color="inherit" onClick={handleBack} sx={{ mr: 2 }}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4" component="div" sx={{ flexGrow: 1, fontWeight: 'bold', textShadow: '2px 2px 4px rgba(0,0,0,0.3)', cursor: 'pointer' }} onClick={handleBack}>
            A-Ziet
          </Typography>
        </Toolbar>
      </AppBar>
      
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box textAlign="center" mb={4}>
          <Typography variant="h2" component="h1" sx={{ color: '#FF6B35', textShadow: '3px 3px 6px rgba(0,0,0,0.2)', mb: 2, transform: 'rotate(-1deg)' }}>
            📢 Announcements
          </Typography>
          <Typography variant="h5" sx={{ color: '#4ECDC4', fontStyle: 'italic', transform: 'rotate(0.5deg)', mb: 3 }}>
            Stay updated with the latest news from ASIET!
          </Typography>
        </Box>

        <Box sx={{ mb: 4, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
          <FormControl sx={{ minWidth: 200 }}>
            <InputLabel>Category</InputLabel>
            <Select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)} sx={{ borderRadius: '15px', backgroundColor: 'white' }}>
              <MenuItem value="">All Categories</MenuItem>
              {categories.map(cat => (
                <MenuItem key={cat._id} value={cat._id}>{cat._id} ({cat.count})</MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            placeholder="Search announcements..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{ startAdornment: <SearchIcon sx={{ mr: 1, color: '#666' }} /> }}
            sx={{ flex: 1, minWidth: 300, backgroundColor: 'white', '& .MuiOutlinedInput-root': { borderRadius: '15px' } }}
          />

          {(selectedCategory || searchTerm) && (
            <Button onClick={() => { setSelectedCategory(''); setSearchTerm(''); }} sx={{ borderRadius: '15px' }}>
              Clear Filters
            </Button>
          )}
        </Box>

        {loading && (
          <Box display="flex" justifyContent="center" py={4}>
            <CircularProgress sx={{ color: '#FF6B35' }} />
          </Box>
        )}

        <Grid container spacing={3}>
          {filteredAnnouncements.map((announcement, index) => (
            <Grid item xs={12} sm={6} md={4} key={announcement._id}>
              <Card
                sx={{
                  borderRadius: '25px',
                  border: `3px solid ${categoryColors[announcement.category] || '#4ECDC4'}`,
                  cursor: 'pointer',
                  transform: `rotate(${getCardRotation(index)}deg)`,
                  transition: 'all 0.3s ease-in-out',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  position: 'relative',
                  overflow: 'visible',
                  '&:hover': { transform: 'rotate(0deg) scale(1.03)', boxShadow: '0 15px 35px rgba(0,0,0,0.2)' },
                }}
                onClick={() => { setSelectedAnnouncement(announcement); setDialogOpen(true); }}
              >
                {announcement.isPinned && (
                  <PinIcon sx={{ position: 'absolute', top: -5, right: -5, color: '#FF6B35', fontSize: 30, transform: 'rotate(45deg)', zIndex: 2, filter: 'drop-shadow(2px 2px 4px rgba(0,0,0,0.3))' }} />
                )}

                {(announcement.priority === 'high' || announcement.priority === 'urgent') && (
                  <Box sx={{ position: 'absolute', top: 10, left: 10, zIndex: 2 }}>
                    <Chip icon={<PriorityIcon />} label={announcement.priority.toUpperCase()} size="small"
                      sx={{ backgroundColor: priorityColors[announcement.priority], color: 'white', fontWeight: 'bold', animation: announcement.priority === 'urgent' ? 'pulse 2s infinite' : 'none' }} />
                  </Box>
                )}

                <CardMedia component="img" height="200" image={announcement.posterImage} alt={announcement.heading} sx={{ borderRadius: '22px 22px 0 0', objectFit: 'cover' }} />
                
                <CardContent sx={{ flexGrow: 1, p: 3 }}>
                  <Typography variant="h6" sx={{ color: categoryColors[announcement.category] || '#FF6B35', fontWeight: 'bold', mb: 2, lineHeight: 1.3 }}>
                    {announcement.heading}
                  </Typography>
                  
                  <Chip icon={<CategoryIcon />} label={announcement.category} size="small"
                    sx={{ backgroundColor: categoryColors[announcement.category] || '#4ECDC4', color: 'white', fontWeight: 'bold', mb: 2 }} />
                  
                  <Typography variant="body2" sx={{ mb: 2, color: '#666', lineHeight: 1.4 }}>
                    {announcement.description.substring(0, 120)}{announcement.description.length > 120 && '...'}
                  </Typography>
                  
                  <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Box display="flex" alignItems="center">
                      <CalendarIcon sx={{ fontSize: 16, mr: 1, color: '#666' }} />
                      <Typography variant="caption" color="textSecondary">
                        {getDaysRemaining(announcement.validUntil)}
                      </Typography>
                    </Box>
                    <Typography variant="caption" color="textSecondary">
                      {dayjs(announcement.publishedAt).fromNow()}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {filteredAnnouncements.length === 0 && !loading && (
          <Box textAlign="center" py={8}>
            <Typography variant="h5" color="textSecondary" mb={2}>No announcements found</Typography>
            <Typography variant="body1" color="textSecondary">
              {selectedCategory || searchTerm ? 'Try adjusting your filters' : 'Check back later for new announcements!'}
            </Typography>
          </Box>
        )}

        <Button variant="outlined" onClick={() => navigate('/')}
          sx={{ borderRadius: '20px', borderColor: '#4ECDC4', color: '#4ECDC4', fontSize: '1.1rem', fontWeight: 'bold', px: 4, py: 1.5, mt: 4,
            '&:hover': { backgroundColor: '#4ECDC4', color: 'white', transform: 'scale(1.05)' }, transition: 'all 0.3s ease-in-out' }}>
          ← Back to Home
        </Button>
      </Container>

      {isAdmin && (
        <Tooltip title="Add Announcement" placement="left">
          <Fab color="primary" onClick={() => setAddDialogOpen(true)}
            sx={{ position: 'fixed', bottom: 32, right: 32, backgroundColor: '#FF6B35', '&:hover': { backgroundColor: '#E55A2B', transform: 'scale(1.1)' }, transition: 'all 0.3s ease-in-out' }}>
            <AddIcon />
          </Fab>
        </Tooltip>
      )}

      {/* Details Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: '20px' } }}>
        {selectedAnnouncement && (
          <>
            <Box sx={{ height: 300, backgroundImage: `url(${selectedAnnouncement.posterImage})`, backgroundSize: 'cover', backgroundPosition: 'center', borderRadius: '20px 20px 0 0', position: 'relative', display: 'flex', alignItems: 'flex-end' }}>
              <Box sx={{ background: 'linear-gradient(transparent, rgba(0,0,0,0.8))', width: '100%', p: 3, borderRadius: '20px 20px 0 0' }}>
                <Typography variant="h4" sx={{ color: 'white', fontWeight: 'bold', textShadow: '2px 2px 4px rgba(0,0,0,0.8)' }}>
                  {selectedAnnouncement.heading}
                </Typography>
              </Box>
            </Box>
            
            <DialogContent sx={{ p: 4 }}>
              <Box display="flex" gap={1} flexWrap="wrap" mb={3}>
                <Chip label={selectedAnnouncement.category} sx={{ backgroundColor: categoryColors[selectedAnnouncement.category], color: 'white', fontWeight: 'bold' }} />
                <Chip label={selectedAnnouncement.priority.toUpperCase()} sx={{ backgroundColor: priorityColors[selectedAnnouncement.priority], color: 'white', fontWeight: 'bold' }} />
                <Chip label={`Target: ${selectedAnnouncement.targetAudience}`} sx={{ backgroundColor: '#96CEB4', color: 'white' }} />
                {selectedAnnouncement.isPinned && <Chip icon={<PinIcon />} label="PINNED" sx={{ backgroundColor: '#FF6B35', color: 'white', fontWeight: 'bold' }} />}
              </Box>
              
              <Typography variant="body1" paragraph sx={{ lineHeight: 1.6 }}>
                {selectedAnnouncement.description}
              </Typography>
              
              {selectedAnnouncement.tags && selectedAnnouncement.tags.length > 0 && (
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle2" color="primary" gutterBottom>Tags:</Typography>
                  <Box display="flex" gap={1} flexWrap="wrap">
                    {selectedAnnouncement.tags.map((tag, index) => (
                      <Chip key={index} label={tag} size="small" variant="outlined"
                        sx={{ borderColor: categoryColors[selectedAnnouncement.category], color: categoryColors[selectedAnnouncement.category] }} />
                    ))}
                  </Box>
                </Box>
              )}
              
              <Box display="flex" justifyContent="space-between" alignItems="center" mt={3}>
                <Box>
                  <Typography variant="body2" color="textSecondary">
                    <PersonIcon sx={{ fontSize: 16, mr: 1, verticalAlign: 'middle' }} />
                    Published {dayjs(selectedAnnouncement.publishedAt).format('MMMM D, YYYY')}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    <CalendarIcon sx={{ fontSize: 16, mr: 1, verticalAlign: 'middle' }} />
                    Valid until {dayjs(selectedAnnouncement.validUntil).format('MMMM D, YYYY')}
                  </Typography>
                </Box>
                <Typography variant="body2" color="textSecondary">
                  <ViewIcon sx={{ fontSize: 16, mr: 1, verticalAlign: 'middle' }} />
                  {selectedAnnouncement.viewCount} views
                </Typography>
              </Box>
            </DialogContent>
            
            <DialogActions sx={{ p: 3, pt: 0 }}>
              <Button onClick={() => setDialogOpen(false)}
                sx={{ borderRadius: '15px', px: 3, backgroundColor: categoryColors[selectedAnnouncement.category], color: 'white',
                  '&:hover': { backgroundColor: categoryColors[selectedAnnouncement.category], opacity: 0.8 } }}>
                Close
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Add Dialog */}
      <Dialog open={addDialogOpen} onClose={() => setAddDialogOpen(false)} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: '20px' } }}>
        <DialogTitle sx={{ backgroundColor: '#FF6B35', color: 'white', textAlign: 'center', borderRadius: '20px 20px 0 0', py: 3 }}>
          <Typography variant="h4" component="div">📝 Create New Announcement</Typography>
        </DialogTitle>
        
        <form onSubmit={handleAddSubmit}>
          <DialogContent sx={{ p: 4 }}>
            {addError && <Alert severity="error" sx={{ mb: 3, borderRadius: '10px' }}>{addError}</Alert>}
            {addSuccess && <Alert severity="success" sx={{ mb: 3, borderRadius: '10px' }}>Announcement created successfully!</Alert>}
            
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField fullWidth label="Heading *" value={addForm.heading}
                  onChange={(e) => setAddForm(prev => ({ ...prev, heading: e.target.value }))}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: '15px' } }} />
              </Grid>
              
              <Grid item xs={12}>
                <TextField fullWidth multiline rows={4} label="Description *" value={addForm.description}
                  onChange={(e) => setAddForm(prev => ({ ...prev, description: e.target.value }))}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: '15px' } }} />
              </Grid>
              
              <Grid item xs={12}>
                <TextField fullWidth label="Poster Image URL *" value={addForm.posterImage}
                  onChange={(e) => setAddForm(prev => ({ ...prev, posterImage: e.target.value }))}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: '15px' } }} />
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Category *</InputLabel>
                  <Select value={addForm.category} onChange={(e) => setAddForm(prev => ({ ...prev, category: e.target.value }))} sx={{ borderRadius: '15px' }}>
                    {Object.keys(categoryColors).map(category => (
                      <MenuItem key={category} value={category}>{category}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Priority</InputLabel>
                  <Select value={addForm.priority} onChange={(e) => setAddForm(prev => ({ ...prev, priority: e.target.value }))} sx={{ borderRadius: '15px' }}>
                    <MenuItem value="low">Low</MenuItem>
                    <MenuItem value="normal">Normal</MenuItem>
                    <MenuItem value="high">High</MenuItem>
                    <MenuItem value="urgent">Urgent</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Target Audience</InputLabel>
                  <Select value={addForm.targetAudience} onChange={(e) => setAddForm(prev => ({ ...prev, targetAudience: e.target.value }))} sx={{ borderRadius: '15px' }}>
                    <MenuItem value="all">All</MenuItem>
                    <MenuItem value="students">Students</MenuItem>
                    <MenuItem value="faculty">Faculty</MenuItem>
                    <MenuItem value="staff">Staff</MenuItem>
                    <MenuItem value="parents">Parents</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <DatePicker label="Valid Until" value={addForm.validUntil}
                  onChange={(date) => setAddForm(prev => ({ ...prev, validUntil: date }))}
                  renderInput={(params) => <TextField {...params} fullWidth sx={{ '& .MuiOutlinedInput-root': { borderRadius: '15px' } }} />} />
              </Grid>
              
              <Grid item xs={12}>
                <TextField fullWidth label="Tags (comma separated)" value={addForm.tags} placeholder="e.g. important, deadline, registration"
                  onChange={(e) => setAddForm(prev => ({ ...prev, tags: e.target.value }))}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: '15px' } }} />
              </Grid>
            </Grid>
          </DialogContent>
          
          <DialogActions sx={{ p: 3, gap: 2 }}>
            <Button onClick={() => setAddDialogOpen(false)} sx={{ borderRadius: '15px', px: 3, color: '#666' }} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" sx={{ borderRadius: '15px', px: 4, backgroundColor: '#FF6B35', '&:hover': { backgroundColor: '#E55A2B' } }} disabled={loading}>
              {loading ? <CircularProgress size={24} color="inherit" /> : 'Create Announcement'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <style jsx>{`
        @keyframes pulse {
          0% { opacity: 1; }
          50% { opacity: 0.5; }
          100% { opacity: 1; }
        }
      `}</style>
    </Box>
  );
};

export default Announcements;