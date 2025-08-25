import React, { useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Grid
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Campaign as AnnouncementIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const Admin = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/login');
    }
  }, [navigate]);

  const adminActions = [
    {
      title: 'Add Event',
      description: 'Create a new event',
      icon: <AddIcon sx={{ fontSize: 40 }} />,
      path: '/add'
    },
    {
      title: 'Edit Event',
      description: 'Modify existing events',
      icon: <EditIcon sx={{ fontSize: 40 }} />,
      path: '/edit'
    },
    {
      title: 'Delete Event',
      description: 'Remove events',
      icon: <DeleteIcon sx={{ fontSize: 40 }} />,
      path: '/delete'
    },
    {
      title: 'View Events',
      description: 'Browse all events',
      icon: <ViewIcon sx={{ fontSize: 40 }} />,
      path: '/view'
    },
    {
      title: 'Manage Announcements',
      description: 'View all announcements',
      icon: <AnnouncementIcon sx={{ fontSize: 40 }} />,
      path: '/manageann'
    },
    {
      title: 'Add Announcement',
      description: 'Create new announcements',
      icon: <AddIcon sx={{ fontSize: 40 }} />,
      path: '/announcementadd'
    },
    {
      title: 'Add Newsletter',
      description: 'Create newsletter entry',
      icon: <AddIcon sx={{ fontSize: 40 }} />,
      color: '#9C88FF',
      path: '/newsletteradd',
    },
    {
      title: 'Manage Newsletters',
      description: 'View all newsletters',
      icon: <ViewIcon sx={{ fontSize: 40 }} />,
      color: '#FF9F43',
      path: '/newsmng',
    },
  ];

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#f5f5f5', pb: 5 }}>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Header */}
        <Box textAlign="center" mb={4}>
          <Typography 
            variant="h2"
            sx={{
              color: '#2c3e50',
              fontWeight: 'bold',
              fontSize: '2.5rem'
            }}
          >
            Admin Dashboard 👨‍💼
          </Typography>
          <Typography 
            variant="h5"
            sx={{
              color: '#34495e',
              fontStyle: 'italic',
              fontSize: '1.4rem'
            }}
          >
            Manage A-Ziet Events & Announcements 🎨
          </Typography>
        </Box>

        {/* Action Cards */}
        <Grid container spacing={4} justifyContent="center">
          {adminActions.map((action, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <motion.div
                whileHover={{ scale: 1.05, y: -5 }}
                whileTap={{ scale: 0.95 }}
              >
                <Card
                  onClick={() => navigate(action.path)}
                  sx={{
                    height: '100%',
                    borderRadius: '16px',
                    border: '2px solid #bdc3c7',
                    backgroundColor: '#ffffff',
                    cursor: 'pointer',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                    transition: 'all 0.3s ease-in-out'
                  }}
                >
                  <CardContent sx={{ textAlign: 'center', p: 3 }}>
                    <Box sx={{ color: '#2c3e50', mb: 2 }}>
                      {action.icon}
                    </Box>
                    <Typography 
                      variant="h5" 
                      sx={{
                        fontWeight: 'bold',
                        color: '#2c3e50',
                        mb: 1
                      }}
                    >
                      {action.title}
                    </Typography>
                    <Typography 
                      variant="body1"
                      sx={{
                        color: '#7f8c8d',
                        fontStyle: 'italic'
                      }}
                    >
                      {action.description}
                    </Typography>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
          ))}
        </Grid>

        {/* Footer */}
        <Box textAlign="center" mt={6}>
          <Typography 
            variant="h6"
            sx={{
              color: '#2c3e50',
              fontStyle: 'italic',
              backgroundColor: '#ecf0f1',
              border: '2px solid #bdc3c7',
              px: 3,
              py: 1,
              display: 'inline-block',
              borderRadius: '12px'
            }}
          >
            🎉 Welcome to the A-Ziet Event Management System! 🎉
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default Admin;