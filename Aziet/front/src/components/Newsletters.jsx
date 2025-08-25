import React, { useState, useEffect } from 'react';
import { ArrowBack as ArrowBackIcon } from '@mui/icons-material';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  CircularProgress,
  AppBar,
  Toolbar,
  IconButton,
} from '@mui/material';
import { 
  Download as DownloadIcon, 
  CalendarMonth as CalendarIcon,
  Description as NewsletterIcon,
  TrendingUp as TrendingIcon 
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { newsletterAPI } from '../services/api';
import Navbar from '../components/Navbar';

const Newsletters = () => {
  const navigate = useNavigate();
  const [newsletters, setNewsletters] = useState([]);
  const [filteredNewsletters, setFilteredNewsletters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState('all');
  const [availableYears, setAvailableYears] = useState([]);
 const handleBack = () => {
    navigate('/'); // Go back to user view (home page)
  };
  useEffect(() => {
    fetchNewsletters();
  }, []);

  useEffect(() => {
    filterNewsletters();
  }, [newsletters, selectedYear]);

  const fetchNewsletters = async () => {
    try {
      setLoading(true);
      const response = await newsletterAPI.getAllNewsletters();
      
      if (response.success) {
        setNewsletters(response.newsletters);
        
        // Extract unique years for filter
        const years = [...new Set(response.newsletters.map(newsletter => newsletter.year))];
        setAvailableYears(years.sort((a, b) => b - a)); // Sort descending
      }
    } catch (error) {
      console.error('Error fetching newsletters:', error);
      setNewsletters([]);
    } finally {
      setLoading(false);
    }
  };

  const filterNewsletters = () => {
    if (selectedYear === 'all') {
      setFilteredNewsletters(newsletters);
    } else {
      setFilteredNewsletters(newsletters.filter(newsletter => newsletter.year === parseInt(selectedYear)));
    }
  };

  const handleNewsletterClick = async (newsletter) => {
    try {
      // Track download
      await newsletterAPI.trackDownload(newsletter._id);
      
      // Open newsletter link in new tab
      window.open(newsletter.link, '_blank');
    } catch (error) {
      console.error('Error tracking download:', error);
      // Still open the link even if tracking fails
      window.open(newsletter.link, '_blank');
    }
  };

  const getMonthOrder = (month) => {
    const months = ['January', 'February', 'March', 'April', 'May', 'June',
                   'July', 'August', 'September', 'October', 'November', 'December'];
    return months.indexOf(month);
  };

  const sortedNewsletters = [...filteredNewsletters].sort((a, b) => {
    // Sort by year (descending) then by month (descending)
    if (a.year !== b.year) {
      return b.year - a.year;
    }
    return getMonthOrder(b.month) - getMonthOrder(a.month);
  });

  if (loading) {
    return (
      <Box sx={{ minHeight: '100vh', backgroundColor: '#FFF8E7' }}>
        {/* Login Page Navbar */}
      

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
     
      <AppBar
        position="sticky" 
        sx={{ 
          background: 'linear-gradient(45deg, #FF6B35 30%, #4ECDC4 90%)',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
        }}
      >
        <Toolbar>
          {/* Back Button */}
          <IconButton
            edge="start"
            color="inherit"
            onClick={handleBack}
            sx={{ mr: 2 }}
          >
            <ArrowBackIcon />
          </IconButton>
          
          {/* Brand */}
          <Typography 
            variant="h4" 
            component="div" 
            sx={{ 
              flexGrow: 1, 
              fontWeight: 'bold',
              textShadow: '2px 2px 4px rgba(0,0,0,0.3)',
              cursor: 'pointer'
            }}
            onClick={handleBack}
          >
            A-Ziet
          </Typography>
        </Toolbar>
      </AppBar>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Header */}
        <Box textAlign="center" mb={4}>
          <Typography 
            variant="h2" 
            component="h1" 
            sx={{ 
              color: '#FF6B35',
              textShadow: '3px 3px 6px rgba(0,0,0,0.2)',
              mb: 2,
              transform: 'rotate(-1deg)',
            }}
          >
            📰 Newsletters
          </Typography>
          <Typography 
            variant="h5" 
            sx={{ 
              color: '#4ECDC4',
              fontStyle: 'italic',
              transform: 'rotate(0.5deg)',
            }}
          >
            Stay Updated with ASIET News & Updates
          </Typography>
        </Box>

        {/* Filter */}
        <Box display="flex" justifyContent="center" mb={4}>
  <FormControl sx={{ minWidth: 200 }}>
    <InputLabel id="year-filter-label">Filter by Year</InputLabel>
    <Select
      labelId="year-filter-label"
      value={selectedYear}
      onChange={(e) => setSelectedYear(e.target.value)}
      label="Filter by Year"
      sx={{
        borderRadius: '15px',
        backgroundColor: 'white',
      }}
    >
      <MenuItem value="all">All Years</MenuItem>
      {availableYears.map((year) => (
        <MenuItem key={year} value={year.toString()}>
          {year}
        </MenuItem>
      ))}
    </Select>
  </FormControl>
</Box>


        {/* Newsletter Grid */}
        {sortedNewsletters.length === 0 ? (
          <Card sx={{
            borderRadius: '25px',
            border: '3px solid #E0E0E0',
            transform: 'rotate(-1deg)',
            p: 4,
            textAlign: 'center'
          }}>
            <CardContent>
              <NewsletterIcon sx={{ fontSize: 80, color: '#E0E0E0', mb: 2 }} />
              <Typography variant="h5" sx={{ color: '#666', mb: 2 }}>
                No Newsletters Available
              </Typography>
              <Typography variant="body1" sx={{ color: '#999' }}>
                {selectedYear !== 'all' 
                  ? `No newsletters found for ${selectedYear}. Try selecting a different year.`
                  : 'Check back later for new newsletters!'
                }
              </Typography>
            </CardContent>
          </Card>
        ) : (
          <Grid container spacing={4}>
            {sortedNewsletters.map((newsletter, index) => (
              <Grid item xs={12} sm={6} md={4} key={newsletter._id}>
                <Card
                  sx={{
                    borderRadius: '25px',
                    border: '3px solid #4ECDC4',
                    cursor: 'pointer',
                    transform: `rotate(${(index % 2 === 0) ? -2 : 2}deg)`,
                    transition: 'all 0.3s ease-in-out',
                    background: `linear-gradient(135deg, #FFFFFF 0%, #F8F9FA 100%)`,
                    boxShadow: '0 8px 25px rgba(78, 205, 196, 0.2)',
                    '&:hover': {
                      transform: 'rotate(0deg) scale(1.05)',
                      boxShadow: '0 15px 35px rgba(78, 205, 196, 0.3)',
                      border: '3px solid #FF6B35',
                    },
                  }}
                  onClick={() => handleNewsletterClick(newsletter)}
                >
                  <CardContent sx={{ p: 3 }}>
                    {/* Header */}
                    <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                      <CalendarIcon sx={{ color: '#4ECDC4', fontSize: 30 }} />
                      <Chip 
                        label={`${newsletter.month} ${newsletter.year}`}
                        sx={{ 
                          backgroundColor: '#4ECDC4',
                          color: 'white',
                          fontWeight: 'bold',
                        }}
                      />
                    </Box>

                    {/* Title */}
                    <Typography 
                      variant="h6" 
                      sx={{ 
                        color: '#FF6B35',
                        fontWeight: 'bold',
                        mb: 2,
                        minHeight: '3rem',
                        display: 'flex',
                        alignItems: 'center',
                      }}
                    >
                      {newsletter.displayTitle}
                    </Typography>

                    {/* Description */}
                    {newsletter.description && (
                      <Typography 
                        variant="body2" 
                        sx={{ 
                          color: '#666',
                          mb: 2,
                          fontStyle: 'italic',
                          minHeight: '2.5rem',
                          overflow: 'hidden',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                        }}
                      >
                        {newsletter.description}
                      </Typography>
                    )}

                    {/* Stats */}
                    <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                      <Box display="flex" alignItems="center" gap={1}>
                        <TrendingIcon sx={{ color: '#96CEB4', fontSize: 16 }} />
                        <Typography variant="caption" sx={{ color: '#96CEB4' }}>
                          {newsletter.downloadCount} downloads
                        </Typography>
                      </Box>
                      
                    </Box>

                    {/* Download Button */}
                    <Button
                      fullWidth
                      variant="contained"
                      startIcon={<DownloadIcon />}
                      sx={{
                        borderRadius: '15px',
                        backgroundColor: '#FF6B35',
                        fontWeight: 'bold',
                        '&:hover': {
                          backgroundColor: '#E55A2B',
                          transform: 'scale(1.02)',
                        },
                        transition: 'all 0.2s ease-in-out',
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleNewsletterClick(newsletter);
                      }}
                    >
                      Read Newsletter
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}

        {/* Back Button */}
        <Box textAlign="center" mt={6}>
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
        </Box>

        {/* Info Section */}
        <Box textAlign="center" mt={4} sx={{ 
          backgroundColor: '#96CEB4', 
          p: 3, 
          borderRadius: '20px',
          transform: 'rotate(1deg)',
        }}>
          <Typography variant="h6" sx={{ color: 'white', mb: 1 }}>
            📧 Stay Connected!
          </Typography>
          <Typography variant="body1" sx={{ color: 'white' }}>
            Get the latest updates, announcements, and news from ASIET. 
            Click on any newsletter to read the full content.
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default Newsletters;