import React, { useState, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Home from './components/Home';
import Events from './components/Events';
import Navbar from './components/Navbar';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import Login from './components/Login';
import Admin from './components/Admin';
import Delete from './components/Delete';
import Add from './components/Add';
import View from './components/View';
import Edit from './components/Edit';
import Lost from './components/Lost';
import Announcements from './components/Announcements';
import AdminAnnouncements from './components/AdminAnnouncements';
import AdminAddAnnouncement from './components/AdminAddAnnouncement';
import Newsletters from './components/Newsletters';
import AddNewsletter from './components/AddNewsletter';
import ManageNewsletters from './components/ManageNewsletters';

function App() {
  const [isAdmin, setIsAdmin] = useState(false);
  const location = useLocation();

  // Check admin status
  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    setIsAdmin(!!token);
  }, [location]);

  // Determine if we should show the back button
  const adminPagesWithBackButton = ['/add', '/delete', '/view', '/edit', '/announcementadd'];
  const showBackButton = isAdmin && adminPagesWithBackButton.includes(location.pathname);

  // Don't show main navbar on login page (login has its own navbar)
  const hideNavbar = location.pathname === '/login' || location.pathname === '/announcements' || location.pathname === '/newsletter';


  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      {/* Conditional Navbar - hidden on login page as it has its own */}
      {!hideNavbar && (
        <Navbar 
          isAdmin={isAdmin} 
          showBackButton={showBackButton}
          onLogout={() => setIsAdmin(false)}
        />
      )}
      
      {/* App routes */}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/events/:date" element={<Events />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/add" element={<Add />} />
        <Route path="/delete" element={<Delete />} />
        <Route path="/view" element={<View />} />
        <Route path="/edit" element={<Edit />} />
        <Route path="/lost" element={<Lost />} />
        <Route path="/announcements" element={<Announcements />} />
        <Route path="/manageann" element={<AdminAnnouncements />} />
         <Route path="/announcementadd" element={<AdminAddAnnouncement />} />
          <Route path="/newsletter" element={<Newsletters />} />
              <Route path="/newsletteradd" element={<AddNewsletter/>} />
               <Route path="/newsmng" element={<ManageNewsletters/>} />
      </Routes>
    </LocalizationProvider>
  );
}

export default App;