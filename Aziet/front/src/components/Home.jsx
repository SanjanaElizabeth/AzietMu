import React, { useState, useEffect } from 'react';
import { Container, Typography, Box, Paper, Button } from '@mui/material';
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { motion, AnimatePresence } from 'framer-motion';
import { eventAPI } from '../services/api';

dayjs.extend(relativeTime);

const Home = () => {
  const [selectedDate, setSelectedDate] = useState(dayjs());
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [closingEvents, setClosingEvents] = useState([]);
  const [showUpcoming, setShowUpcoming] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const upcomingResponse = await eventAPI.getUpcomingEvents(3);
        if (upcomingResponse.success) setUpcomingEvents(upcomingResponse.events);

        const closingResponse = await eventAPI.getClosingRegistrations(3);
        if (closingResponse.success) setClosingEvents(closingResponse.events);
      } catch (error) {
        console.error('Error fetching events:', error);
        setUpcomingEvents([]);
        setClosingEvents([]);
      }
    };

    fetchEvents();

    const interval = setInterval(() => {
      setShowUpcoming((prev) => !prev);
    }, 6000);

    return () => clearInterval(interval);
  }, []);

  const handleDateChange = (newDate) => {
    setSelectedDate(newDate);
    navigate(`/events/${newDate.format('YYYY-MM-DD')}`);
  };

  const getTimeUntilEvent = (eventDate, eventTime) => {
    const eventDateTime = dayjs(`${eventDate} ${eventTime}`, 'YYYY-MM-DD hh:mm A');
    return eventDateTime.fromNow();
  };

  const getRegistrationTimeLeft = (deadline) => {
    const deadlineDate = dayjs(deadline);
    const hoursLeft = deadlineDate.diff(dayjs(), 'hour');
    if (hoursLeft <= 1) {
      const minutesLeft = deadlineDate.diff(dayjs(), 'minute');
      return `${minutesLeft} minutes left!`;
    }
    return `${hoursLeft} hours left!`;
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #1a1a2e, #16213e, #0f3460)',
        pb: 6,
        color: '#fff',
      }}
    >
      <Container maxWidth="md" sx={{ py: 5 }}>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Box textAlign="center" mb={5}>
            <Typography
              variant="h2"
              sx={{
                fontWeight: 'bold',
                fontSize: { xs: '2rem', md: '3rem' },
                background: 'linear-gradient(90deg, #ff6bcb, #7367f0)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              A-Ziet
            </Typography>
            <Typography
              variant="h6"
              sx={{ color: '#b8c6db', fontStyle: 'italic', mt: 1 }}
            >
              A-Z Events of ASIET
            </Typography>
          </Box>
        </motion.div>

        {/* Calendar */}
        <Paper
          elevation={6}
          sx={{
            p: 2,
            borderRadius: '20px',
            background:
              'linear-gradient(145deg, rgba(46,49,146,0.8), rgba(91,134,229,0.7))',
            backdropFilter: 'blur(12px)',
            maxWidth: '350px',
            mx: 'auto',
            mb: 5,
            color: '#fff',
          }}
        >
          <Typography
            variant="subtitle1"
            align="center"
            sx={{ mb: 1, fontWeight: 'bold', color: '#fff' }}
          >
            Pick a Date 📅
          </Typography>
          <DateCalendar
            value={selectedDate}
            onChange={handleDateChange}
            sx={{
              color: '#fff',
              '& .MuiPickersDay-root': {
                borderRadius: '50%',
                color: '#fff',
                '&:hover': {
                  backgroundColor: '#ff6bcb',
                  transform: 'scale(1.1)',
                  transition: '0.2s',
                },
                '&.Mui-selected': {
                  backgroundColor: '#7367f0',
                  color: '#fff',
                },
              },
            }}
          />
        </Paper>

        {/* Events Section */}
        <AnimatePresence mode="wait">
          {showUpcoming ? (
            <motion.div
              key="upcoming"
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 40 }}
              transition={{ duration: 0.5 }}
            >
              <Typography
                variant="h5"
                sx={{
                  mb: 2,
                  fontWeight: 'bold',
                  background: 'linear-gradient(90deg, #ff6bcb, #7367f0)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                🚀 Upcoming Events
              </Typography>
              {upcomingEvents.length === 0 && (
                <Typography color="gray">No upcoming events</Typography>
              )}
              {upcomingEvents.map((event, idx) => (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.2 }}
                >
                  <Paper
                    sx={{
                      p: 3,
                      mb: 3,
                      borderRadius: '16px',
                      background:
                        'linear-gradient(145deg, rgba(115,103,240,0.9), rgba(91,134,229,0.8))',
                      backdropFilter: 'blur(10px)',
                      color: '#fff',
                      boxShadow: '0px 6px 16px rgba(0,0,0,0.4)',
                      transition: 'transform 0.3s',
                      '&:hover': { transform: 'translateY(-5px)' },
                    }}
                  >
                    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                      {event.name}
                    </Typography>
                    <Typography>
                      📅 {dayjs(event.date).format('MMMM DD, YYYY')} at{' '}
                      {event.time}
                    </Typography>
                    <Typography>{event.venue}</Typography>
                    <Typography sx={{ opacity: 0.85 }}>
                      {event.description}
                    </Typography>
                    <Button
                      href={event.registerLink}
                      target="_blank"
                      variant="contained"
                      sx={{
                        mt: 2,
                        borderRadius: '12px',
                        px: 3,
                        py: 1,
                        background: 'linear-gradient(90deg, #ff6bcb, #7367f0)',
                        '&:hover': {
                          background: 'linear-gradient(90deg, #ff85d0, #8576f9)',
                        },
                      }}
                    >
                      Register Now
                    </Button>
                    <Typography sx={{ mt: 1, fontStyle: 'italic' }}>
                      {getTimeUntilEvent(event.date, event.time)}
                    </Typography>
                  </Paper>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="closing"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.5 }}
            >
              <Typography
                variant="h5"
                sx={{
                  mb: 2,
                  fontWeight: 'bold',
                  background: 'linear-gradient(90deg, #ff6bcb, #7367f0)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                ⏳ Closing Soon
              </Typography>
              {closingEvents.length === 0 && (
                <Typography color="gray">No events closing soon</Typography>
              )}
              {closingEvents.map((event, idx) => (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.2 }}
                >
                  <Paper
                    sx={{
                      p: 3,
                      mb: 3,
                      borderRadius: '16px',
                      background:
                        'linear-gradient(145deg, rgba(255,107,203,0.9), rgba(255,206,161,0.8))',
                      backdropFilter: 'blur(10px)',
                      color: '#fff',
                      boxShadow: '0px 6px 16px rgba(0,0,0,0.4)',
                      transition: 'transform 0.3s',
                      '&:hover': { transform: 'translateY(-5px)' },
                    }}
                  >
                    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                      {event.name}
                    </Typography>
                    <Typography>
                      📅 {dayjs(event.date).format('MMMM DD, YYYY')} at{' '}
                      {event.time}
                    </Typography>
                    <Typography>{event.venue}</Typography>
                    <Typography sx={{ opacity: 0.85 }}>
                      {event.description}
                    </Typography>
                    <Button
                      href={event.registerLink}
                      target="_blank"
                      variant="contained"
                      sx={{
                        mt: 2,
                        borderRadius: '12px',
                        px: 3,
                        py: 1,
                        background: 'linear-gradient(90deg, #ff6bcb, #7367f0)',
                        '&:hover': {
                          background: 'linear-gradient(90deg, #ff85d0, #8576f9)',
                        },
                      }}
                    >
                      Register Now
                    </Button>
                    <Typography sx={{ mt: 1, fontStyle: 'italic' }}>
                      {getRegistrationTimeLeft(event.registrationDeadline)}
                    </Typography>
                  </Paper>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer */}
        <Box textAlign="center" mt={6}>
          <Typography
            variant="h6"
            sx={{
              px: 3,
              py: 1,
              display: 'inline-block',
              borderRadius: '12px',
              fontStyle: 'italic',
              background: 'linear-gradient(90deg, #ff6bcb, #7367f0)',
              color: '#fff',
              boxShadow: '0px 4px 12px rgba(0,0,0,0.3)',
            }}
          >
            🎉 Discover amazing events happening at ASIET! 🎉
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default Home;
