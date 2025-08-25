import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemText,
  ListItemButton,
  Button,
  Box,
} from '@mui/material';
import { 
  Menu as MenuIcon, 
  Close as CloseIcon,
  ArrowBack as ArrowBackIcon 
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';

const Navbar = ({ isAdmin = false, onLogout, showBackButton = false }) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleDrawerToggle = () => {
    setDrawerOpen(!drawerOpen);
  };

  const handleLogin = () => {
    navigate('/login');
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    if (onLogout) onLogout();
    navigate('/');
  };

  const handleBack = () => {
    navigate('/admin');
  };

  const drawerItems = isAdmin ? [] : [
    { text: 'Home', action: () => navigate('/') },
    { text: 'Announcements', action: () => navigate('/announcements') },
    { text: 'Lost & Found', action: () => navigate('/lost') },
    { text: 'Newsletter', action: () => navigate('/newsletter') },
    { text: 'About Us', action: () => alert('About A-Ziet: Your premier college event management platform!') },
    { text: 'Contact', action: () => alert('Contact: admin@aziet.edu') },
    { text: 'Mail', action: () => window.open('mailto:admin@aziet.edu') },
  ];

  return (
    <>
      <AppBar 
        position="sticky" 
       
        sx={{ 
          width:'100%',
          background: 'linear-gradient(135deg, #1a1a2e, #16213e, #0f3460)',
          boxShadow: '0px 6px 16px rgba(0,0,0,0.4)',
          backdropFilter: 'blur(12px)',
        }}
      >
        <Toolbar>
          {/* Left side - Menu/Back button */}
          {!isAdmin && (
            <IconButton
              edge="start"
              color="inherit"
              onClick={handleDrawerToggle}
              sx={{ mr: 2 }}
            >
              <MenuIcon />
            </IconButton>
          )}
          
          {isAdmin && showBackButton && (
            <IconButton
              edge="start"
              color="inherit"
              onClick={handleBack}
              sx={{ mr: 2 }}
            >
              <ArrowBackIcon />
            </IconButton>
          )}
          
          {/* Brand */}
          <Typography 
            variant="h4" 
            component="div" 
            sx={{ 
              flexGrow: 1, 
              fontWeight: 'bold',
              cursor: 'pointer',
              background: 'linear-gradient(90deg, #ff6bcb, #7367f0)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
            onClick={() => navigate('/')}
          >
            A-Ziet
          </Typography>
          
          {/* Right Side Buttons */}
          {isAdmin ? (
            <Box sx={{ display: 'flex', gap: 1 }}>
              {!showBackButton && location.pathname !== '/admin' && (
                <Button 
                  onClick={() => navigate('/admin')}
                  sx={{ 
                    backgroundColor: 'rgba(255,255,255,0.15)',
                    color: '#fff',
                    borderRadius: '20px',
                    px: 2,
                    '&:hover': { backgroundColor: 'rgba(255,255,255,0.25)' }
                  }}
                >
                  Dashboard
                </Button>
              )}
              <Button 
                onClick={handleLogout}
                sx={{ 
                  backgroundColor: 'rgba(255,255,255,0.15)',
                  color: '#fff',
                  borderRadius: '20px',
                  px: 2,
                  '&:hover': { backgroundColor: 'rgba(255,255,255,0.25)' }
                }}
              >
                Logout
              </Button>
            </Box>
          ) : (
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button 
                onClick={handleLogin}
                sx={{ 
                  backgroundColor: 'rgba(255,255,255,0.15)',
                  color: '#fff',
                  borderRadius: '20px',
                  px: 2,
                  '&:hover': { backgroundColor: 'rgba(255,255,255,0.25)' }
                }}
              >
                Login
              </Button>
            </Box>
          )}
        </Toolbar>
      </AppBar>

      {/* Drawer */}
      {!isAdmin && (
        <Drawer
          anchor="left"
          open={drawerOpen}
          onClose={handleDrawerToggle}
          sx={{
            '& .MuiDrawer-paper': {
              width: 250,
              background: 'linear-gradient(145deg, rgba(46,49,146,0.95), rgba(91,134,229,0.9))',
              backdropFilter: 'blur(12px)',
              color: '#fff',
            },
          }}
        >
          <Box sx={{ p: 2 }}>
            <IconButton onClick={handleDrawerToggle} sx={{ mb: 2, color: '#fff' }}>
              <CloseIcon />
            </IconButton>
            <List>
              {drawerItems.map((item, index) => (
                <ListItem key={index} disablePadding>
                  <ListItemButton
                    onClick={() => {
                      item.action();
                      setDrawerOpen(false);
                    }}
                    sx={{
                      borderRadius: '10px',
                      mb: 1,
                      '&:hover': {
                        backgroundColor: 'rgba(255,255,255,0.15)',
                      }
                    }}
                  >
                    <ListItemText 
                      primary={item.text} 
                      sx={{ 
                        '& .MuiListItemText-primary': {
                          fontWeight: 'bold',
                          color: '#fff',
                        }
                      }}
                    />
                  </ListItemButton>
                </ListItem>
              ))}
            </List>
          </Box>
        </Drawer>
      )}
    </>
  );
};

export default Navbar;
