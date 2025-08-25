import axios from 'axios';
import dayjs from 'dayjs';

// Base API configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Helper function to format dates
const formatDate = (date) => {
  if (!date) return '';
  
  // If it's already a string in YYYY-MM-DD format, return as is
  if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return date;
  }
  
  // If it's a dayjs object or Date object, format it
  if (date && typeof date.format === 'function') {
    return date.format('YYYY-MM-DD');
  }
  
  // If it's a Date object
  if (date instanceof Date) {
    return dayjs(date).format('YYYY-MM-DD');
  }
  
  // Try to parse the date and format it
  return dayjs(date).format('YYYY-MM-DD');
};

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('adminToken');
    if (token) {
     config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('adminToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Event API calls
export const eventAPI = {
  // Get events by date
  getEventsByDate: async (date) => {
    try {
      const response = await api.get(`/events/date/${date}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching events:', error);
      throw error;
    }
  },

  // Get all events with filters
  getAllEvents: async (params = {}) => {
    try {
      const response = await api.get('/events', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching all events:', error);
      throw error;
    }
  },

  // Get upcoming events
  getUpcomingEvents: async (limit = 10) => {
    try {
      const response = await api.get('/events', { 
        params: { upcoming: 'true', limit } 
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching upcoming events:', error);
      throw error;
    }
  },

  // Get events with closing registrations
  getClosingRegistrations: async (limit = 10) => {
    try {
      const response = await api.get('/events', { 
        params: { closing: 'true', limit } 
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching closing registrations:', error);
      throw error;
    }
  },

  // Get single event by ID
  getEventById: async (eventId) => {
    try {
      const response = await api.get(`/events/${eventId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching event:', error);
      throw error;
    }
  },

  // Create new event
createEvent: async (eventData) => {
  try {
    // Remove the date formatting here since it's already done in Add.jsx
    const response = await api.post('/events', eventData);
    return response.data;
  } catch (error) {
    console.error('Error creating event:', error);
    throw error;
  }
},


  // Update event
  updateEvent: async (eventId, eventData) => {
    try {
      // Format the date if it exists
      const formattedData = {
        ...eventData,
      };
      
      if (eventData.date && typeof eventData.date.format === 'function') {
        formattedData.date = eventData.date.format('YYYY-MM-DD');
      }
      
   const response = await api.put(`/events/${eventId}`, formattedData);
      return response.data;
    } catch (error) {
      console.error('Error updating event:', error);
      throw error;
    }
  },

  // Delete event
  deleteEvent: async (eventId) => {
    try {
      const response = await api.delete(`/events/${eventId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting event:', error);
      throw error;
    }
  },

  // Update event status
  updateEventStatus: async (eventId, status) => {
    try {
       const response = await api.patch(`/events/${eventId}/status`, { status });
      return response.data;
    } catch (error) {
      console.error('Error updating event status:', error);
      throw error;
    }
  },

  // Get event statistics
  getEventStats: async () => {
    try {
      const response = await api.get('/events/stats/overview');
      return response.data;
    } catch (error) {
      console.error('Error fetching event stats:', error);
      throw error;
    }
  },
};

// Lost and Found API calls
export const lostFoundAPI = {
  getAllItems: async (params = {}) => {
    try {
      const response = await api.get('/lostfound', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching lost/found items:', error);
      return { success: false, items: [] };
    }
  },

  getRecentItems: async (limit = 6) => {
    try {
      const response = await api.get('/lostfound/recent', { params: { limit } });
      return response.data;
    } catch (error) {
      console.error('Error fetching recent items:', error);
      return { success: false, recentLost: [], recentFound: [] };
    }
  },

  getItemById: async (itemId) => {
    try {
      const response = await api.get(`/lostfound/${itemId}`);   // ✅ fixed
      return response.data;
    } catch (error) {
      console.error('Error fetching item:', error);
      throw error;
    }
  },

  createItem: async (itemData) => {
    try {
      const formattedData = {
        ...itemData,
        dateIncident: formatDate(itemData.dateIncident),
      };

      const response = await api.post('/lostfound', formattedData);
      return response.data;
    } catch (error) {
      console.error('Error creating lost/found item:', error);
      throw error;
    }
  },

  updateItem: async (itemId, itemData) => {
    try {
      const formattedData = {
        ...itemData,
        dateIncident: formatDate(itemData.dateIncident),
      };

      const response = await api.put(`/lostfound/${itemId}`, formattedData);  // ✅ fixed
      return response.data;
    } catch (error) {
      console.error('Error updating item:', error);
      throw error;
    }
  },

  deleteItem: async (itemId) => {
    try {
      const response = await api.delete(`/lostfound/${itemId}`);   // ✅ fixed
      return response.data;
    } catch (error) {
      console.error('Error deleting item:', error);
      throw error;
    }
  },
};

// Announcements API calls
export const announcementAPI = {
  getAllAnnouncements: async (params = {}) => {
    try {
      const response = await api.get('/announcements', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching announcements:', error);
      return { success: false, announcements: [] };
    }
  },

  getRecentAnnouncements: async (limit = 5) => {
    try {
      const response = await api.get('/announcements/recent', { params: { limit } });
      return response.data;
    } catch (error) {
      console.error('Error fetching recent announcements:', error);
      return { success: false, announcements: [] };
    }
  },

  getUrgentAnnouncements: async () => {
    try {
      const response = await api.get('/announcements/urgent');
      return response.data;
    } catch (error) {
      console.error('Error fetching urgent announcements:', error);
      return { success: false, announcements: [] };
    }
  },

  getAnnouncementById: async (announcementId) => {
    try {
      const response = await api.get(`/announcements/${announcementId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching announcement:', error);
      throw error;
    }
  },

  getCategories: async () => {
    try {
      const response = await api.get('/announcements/categories');
      return response.data;
    } catch (error) {
      console.error('Error fetching categories:', error);
      return { success: false, categories: [] };
    }
  },

  createAnnouncement: async (announcementData) => {
    try {
      const formattedData = {
        ...announcementData,
        validUntil: formatDate(announcementData.validUntil),
      };
      
      const response = await api.post('/announcements', formattedData);
      return response.data;
    } catch (error) {
      console.error('Error creating announcement:', error);
      throw error;
    }
  },

  updateAnnouncement: async (announcementId, announcementData) => {
    try {
      const formattedData = { ...announcementData };
      if (announcementData.validUntil) {
        formattedData.validUntil = formatDate(announcementData.validUntil);
      }
      
      const response = await api.put(`/announcements/${announcementId}`, formattedData)
;
      return response.data;
    } catch (error) {
      console.error('Error updating announcement:', error);
      throw error;
    }
  },

  deleteAnnouncement: async (announcementId) => {
    try {
      const response = await api.delete(`/announcements/${announcementId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting announcement:', error);
      throw error;
    }
  },

  togglePin: async (announcementId) => {
    try {
      const response = await api.patch(`/announcements/${announcementId}/toggle-pin`);
      return response.data;
    } catch (error) {
      console.error('Error toggling pin:', error);
      throw error;
    }
  },

  getStats: async () => {
    try {
      const response = await api.get('/announcements/stats/overview');
      return response.data;
    } catch (error) {
      console.error('Error fetching announcement stats:', error);
      throw error;
    }
  },
};

// Add this to your existing src/services/api.js file

// Newsletter API calls
export const newsletterAPI = {
  // Get all newsletters
  getAllNewsletters: async (params = {}) => {
    try {
      const response = await api.get('/newsletters', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching newsletters:', error);
      throw error;
    }
  },

  // Get newsletters by year
  getNewslettersByYear: async (year) => {
    try {
      const response = await api.get('/newsletters', { 
        params: { year } 
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching newsletters by year:', error);
      throw error;
    }
  },

  // Get recent newsletters
  getRecentNewsletters: async (limit = 6) => {
    try {
      const response = await api.get('/newsletters', { 
        params: { recent: 'true', limit } 
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching recent newsletters:', error);
      throw error;
    }
  },

  // Get single newsletter by ID
  getNewsletterById: async (newsletterId) => {
    try {
      const response = await api.get(`/newsletters/${newsletterId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching newsletter:', error);
      throw error;
    }
  },

  // Create new newsletter (Admin only)
  createNewsletter: async (newsletterData) => {
    try {
      const response = await api.post('/newsletters', newsletterData);
      return response.data;
    } catch (error) {
      console.error('Error creating newsletter:', error);
      throw error;
    }
  },

  // Update newsletter (Admin only)
  updateNewsletter: async (newsletterId, newsletterData) => {
    try {
      const response = await api.put(`/newsletters/${newsletterId}`, newsletterData);
      return response.data;
    } catch (error) {
      console.error('Error updating newsletter:', error);
      throw error;
    }
  },

  // Delete newsletter (Admin only)
  deleteNewsletter: async (newsletterId) => {
    try {
      const response = await api.delete(`/newsletters/${newsletterId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting newsletter:', error);
      throw error;
    }
  },

  // Track newsletter download
  trackDownload: async (newsletterId) => {
    try {
      const response = await api.post(`/newsletters/${newsletterId}/download`);
      return response.data;
    } catch (error) {
      console.error('Error tracking download:', error);
      throw error;
    }
  },

  // Get newsletter statistics (Admin only)
  getNewsletterStats: async () => {
    try {
      const response = await api.get('/newsletters/stats/overview');
      return response.data;
    } catch (error) {
      console.error('Error fetching newsletter stats:', error);
      throw error;
    }
  },
};

// Auth API calls
export const authAPI = {
  // Admin login
  login: async (credentials) => {
    try {
      const response = await api.post('/auth/login', credentials);
      if (response.data.success && response.data.token) {
        localStorage.setItem('adminToken', response.data.token);
      }
      return response.data;
    } catch (error) {
      console.error('Error logging in:', error);
      throw error;
    }
  },

  // Verify token
  verifyToken: async () => {
    try {
      const response = await api.get('/auth/verify');
      return response.data;
    } catch (error) {
      console.error('Error verifying token:', error);
      throw error;
    }
  },

  // Logout
  logout: async () => {
    try {
      await api.post('/auth/logout');
      localStorage.removeItem('adminToken');
      return { success: true };
    } catch (error) {
      // Even if API call fails, remove token locally
      localStorage.removeItem('adminToken');
      console.error('Error during logout:', error);
      return { success: true };
    }
  },

  // Get admin profile
  getProfile: async () => {
    try {
      const response = await api.get('/auth/profile');
      return response.data;
    } catch (error) {
      console.error('Error fetching profile:', error);
      throw error;
    }
  },
};

export default api;