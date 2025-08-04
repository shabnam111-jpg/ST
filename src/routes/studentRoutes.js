const express = require('express');
const Teacher = require('../models/Teacher');
const Appointment = require('../models/Appointment');
const Message = require('../models/Message');
const User = require('../models/User');
const logger = require('../utils/logger');
const { authenticateToken, requireStudent } = require('../middleware/auth');
const { validateAppointmentBooking, validateMessage, validateStudentProfile } = require('../middleware/validation');

const router = express.Router();

// Apply authentication and student authorization to all routes
router.use(authenticateToken);
router.use(requireStudent);

// Dashboard - Get student statistics
router.get('/dashboard', async (req, res) => {
  try {
    const studentId = req.user.uid;
    
    const [appointmentStats, unreadMessages, upcomingAppointments] = await Promise.all([
      Appointment.getStats(null, studentId),
      Message.getUnreadCount(studentId),
      Appointment.getByStudentId(studentId, 5, 0, 'approved')
    ]);

    // Filter upcoming appointments (today and future)
    const today = new Date().toISOString().split('T')[0];
    const upcoming = upcomingAppointments.filter(apt => apt.date >= today);

    res.json({
      success: true,
      data: {
        appointments: appointmentStats,
        unreadMessages,
        upcomingAppointments: upcoming
      }
    });

  } catch (error) {
    logger.error('Error getting student dashboard data', {
      error: error.message,
      studentId: req.user.uid
    });

    res.status(500).json({
      success: false,
      message: 'Failed to get dashboard data'
    });
  }
});

// Update student profile
router.put('/profile', validateStudentProfile, async (req, res) => {
  try {
    const updateData = req.body;
    const user = await User.update(req.user.uid, updateData);

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: user
    });

  } catch (error) {
    logger.error('Error updating student profile', {
      error: error.message,
      studentId: req.user.uid,
      updateData
    });

    res.status(500).json({
      success: false,
      message: 'Failed to update profile'
    });
  }
});

// Search teachers
router.get('/teachers/search', async (req, res) => {
  try {
    const {
      q: searchTerm,
      department,
      subject,
      page = 1,
      limit = 10
    } = req.query;

    const offset = (page - 1) * limit;
    let teachers;

    const filters = {
      isAvailable: true
    };

    if (department) filters.department = department;
    if (subject) filters.subject = subject;

    if (searchTerm) {
      teachers = await Teacher.search(searchTerm, filters);
    } else {
      teachers = await Teacher.getAll(parseInt(limit), offset, filters);
    }

    res.json({
      success: true,
      data: teachers,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: teachers.length
      }
    });

  } catch (error) {
    logger.error('Error searching teachers', {
      error: error.message,
      studentId: req.user.uid,
      searchTerm: req.query.q
    });

    res.status(500).json({
      success: false,
      message: 'Failed to search teachers'
    });
  }
});

// Get all teachers (for browsing)
router.get('/teachers', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      department,
      subject
    } = req.query;

    const offset = (page - 1) * limit;
    const filters = { isAvailable: true };
    
    if (department) filters.department = department;
    if (subject) filters.subject = subject;

    const teachers = await Teacher.getAll(parseInt(limit), offset, filters);

    res.json({
      success: true,
      data: teachers,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: teachers.length
      }
    });

  } catch (error) {
    logger.error('Error getting teachers list', {
      error: error.message,
      studentId: req.user.uid
    });

    res.status(500).json({
      success: false,
      message: 'Failed to get teachers list'
    });
  }
});

// Get teacher details
router.get('/teachers/:teacherId', async (req, res) => {
  try {
    const { teacherId } = req.params;
    const teacher = await Teacher.getById(teacherId);

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found'
      });
    }

    // Get teacher's basic user info
    const user = await User.getById(teacherId);
    const schedule = await Teacher.getSchedule(teacherId);

    res.json({
      success: true,
      data: {
        ...teacher,
        firstName: user?.firstName,
        lastName: user?.lastName,
        email: user?.email,
        profilePicture: user?.profilePicture,
        schedule
      }
    });

  } catch (error) {
    logger.error('Error getting teacher details', {
      error: error.message,
      studentId: req.user.uid,
      teacherId: req.params.teacherId
    });

    res.status(500).json({
      success: false,
      message: 'Failed to get teacher details'
    });
  }
});

// Get departments list
router.get('/departments', async (req, res) => {
  try {
    const departments = await Teacher.getDepartments();

    res.json({
      success: true,
      data: departments
    });

  } catch (error) {
    logger.error('Error getting departments', {
      error: error.message,
      studentId: req.user.uid
    });

    res.status(500).json({
      success: false,
      message: 'Failed to get departments'
    });
  }
});

// Get subjects list
router.get('/subjects', async (req, res) => {
  try {
    const subjects = await Teacher.getSubjects();

    res.json({
      success: true,
      data: subjects
    });

  } catch (error) {
    logger.error('Error getting subjects', {
      error: error.message,
      studentId: req.user.uid
    });

    res.status(500).json({
      success: false,
      message: 'Failed to get subjects'
    });
  }
});

// Book appointment
router.post('/appointments', validateAppointmentBooking, async (req, res) => {
  try {
    const appointmentData = {
      ...req.body,
      studentId: req.user.uid
    };

    // Check if teacher exists and is available
    const teacher = await Teacher.getById(appointmentData.teacherId);
    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found'
      });
    }

    if (!teacher.isAvailable) {
      return res.status(400).json({
        success: false,
        message: 'Teacher is currently not available for appointments'
      });
    }

    // Check for conflicts (even for pending appointments)
    const conflicts = await Appointment.checkConflicts(
      appointmentData.teacherId,
      appointmentData.date,
      appointmentData.time,
      appointmentData.duration || 30
    );

    if (conflicts.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'The selected time slot is not available',
        conflicts
      });
    }

    // Validate appointment date (not in the past)
    const appointmentDateTime = new Date(`${appointmentData.date}T${appointmentData.time}`);
    if (appointmentDateTime < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot book appointments in the past'
      });
    }

    const appointment = await Appointment.create(appointmentData);

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully. Waiting for teacher approval.',
      data: appointment
    });

  } catch (error) {
    logger.error('Error booking appointment', {
      error: error.message,
      studentId: req.user.uid,
      appointmentData: req.body
    });

    res.status(500).json({
      success: false,
      message: 'Failed to book appointment'
    });
  }
});

// Get student's appointments
router.get('/appointments', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status
    } = req.query;

    const offset = (page - 1) * limit;
    const appointments = await Appointment.getByStudentId(
      req.user.uid,
      parseInt(limit),
      offset,
      status
    );

    res.json({
      success: true,
      data: appointments,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: appointments.length
      }
    });

  } catch (error) {
    logger.error('Error getting student appointments', {
      error: error.message,
      studentId: req.user.uid
    });

    res.status(500).json({
      success: false,
      message: 'Failed to get appointments'
    });
  }
});

// Get specific appointment
router.get('/appointments/:appointmentId', async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const appointment = await Appointment.getById(appointmentId);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    if (appointment.studentId !== req.user.uid) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access to appointment'
      });
    }

    res.json({
      success: true,
      data: appointment
    });

  } catch (error) {
    logger.error('Error getting appointment details', {
      error: error.message,
      studentId: req.user.uid,
      appointmentId: req.params.appointmentId
    });

    res.status(500).json({
      success: false,
      message: 'Failed to get appointment details'
    });
  }
});

// Cancel appointment
router.put('/appointments/:appointmentId/cancel', async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const { notes = '' } = req.body;

    const appointment = await Appointment.getById(appointmentId);
    
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    if (appointment.studentId !== req.user.uid) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access to appointment'
      });
    }

    if (appointment.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel completed appointment'
      });
    }

    const updatedAppointment = await Appointment.cancel(appointmentId, notes);

    res.json({
      success: true,
      message: 'Appointment cancelled successfully',
      data: updatedAppointment
    });

  } catch (error) {
    logger.error('Error cancelling appointment', {
      error: error.message,
      studentId: req.user.uid,
      appointmentId: req.params.appointmentId
    });

    res.status(500).json({
      success: false,
      message: 'Failed to cancel appointment'
    });
  }
});

// Add feedback to appointment
router.put('/appointments/:appointmentId/feedback', async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const { rating, feedback } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5'
      });
    }

    const appointment = await Appointment.getById(appointmentId);
    
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    if (appointment.studentId !== req.user.uid) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access to appointment'
      });
    }

    if (appointment.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Can only add feedback to completed appointments'
      });
    }

    const updatedAppointment = await Appointment.addFeedback(appointmentId, rating, feedback);

    res.json({
      success: true,
      message: 'Feedback added successfully',
      data: updatedAppointment
    });

  } catch (error) {
    logger.error('Error adding appointment feedback', {
      error: error.message,
      studentId: req.user.uid,
      appointmentId: req.params.appointmentId
    });

    res.status(500).json({
      success: false,
      message: 'Failed to add feedback'
    });
  }
});

// Messages
router.get('/messages', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      type = 'inbox',
      isRead
    } = req.query;

    const offset = (page - 1) * limit;
    let messages;

    if (type === 'sent') {
      messages = await Message.getSentMessages(req.user.uid, parseInt(limit), offset);
    } else {
      const readFilter = isRead !== undefined ? (isRead === 'true') : null;
      messages = await Message.getInbox(req.user.uid, parseInt(limit), offset, readFilter);
    }

    res.json({
      success: true,
      data: messages,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: messages.length
      }
    });

  } catch (error) {
    logger.error('Error getting student messages', {
      error: error.message,
      studentId: req.user.uid
    });

    res.status(500).json({
      success: false,
      message: 'Failed to get messages'
    });
  }
});

router.post('/messages', validateMessage, async (req, res) => {
  try {
    const messageData = {
      ...req.body,
      senderId: req.user.uid
    };

    // Validate recipient exists and is a teacher
    const recipient = await User.getById(messageData.recipientId);
    if (!recipient) {
      return res.status(404).json({
        success: false,
        message: 'Recipient not found'
      });
    }

    if (recipient.role !== 'teacher') {
      return res.status(400).json({
        success: false,
        message: 'Can only send messages to teachers'
      });
    }

    const message = await Message.create(messageData);

    res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      data: message
    });

  } catch (error) {
    logger.error('Error sending message', {
      error: error.message,
      studentId: req.user.uid,
      messageData: req.body
    });

    res.status(500).json({
      success: false,
      message: 'Failed to send message'
    });
  }
});

router.put('/messages/:messageId/read', async (req, res) => {
  try {
    const { messageId } = req.params;
    const message = await Message.markAsRead(messageId);

    res.json({
      success: true,
      message: 'Message marked as read',
      data: message
    });

  } catch (error) {
    logger.error('Error marking message as read', {
      error: error.message,
      studentId: req.user.uid,
      messageId: req.params.messageId
    });

    res.status(500).json({
      success: false,
      message: 'Failed to mark message as read'
    });
  }
});

// Reply to message
router.post('/messages/:messageId/reply', validateMessage, async (req, res) => {
  try {
    const { messageId } = req.params;
    const replyData = {
      ...req.body,
      senderId: req.user.uid
    };

    const reply = await Message.reply(messageId, replyData);

    res.status(201).json({
      success: true,
      message: 'Reply sent successfully',
      data: reply
    });

  } catch (error) {
    logger.error('Error replying to message', {
      error: error.message,
      studentId: req.user.uid,
      messageId: req.params.messageId
    });

    res.status(500).json({
      success: false,
      message: 'Failed to send reply'
    });
  }
});

// Search messages
router.get('/messages/search', async (req, res) => {
  try {
    const {
      q: searchTerm,
      page = 1,
      limit = 10
    } = req.query;

    if (!searchTerm) {
      return res.status(400).json({
        success: false,
        message: 'Search term is required'
      });
    }

    const offset = (page - 1) * limit;
    const messages = await Message.search(req.user.uid, searchTerm, parseInt(limit), offset);

    res.json({
      success: true,
      data: messages,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: messages.length
      }
    });

  } catch (error) {
    logger.error('Error searching messages', {
      error: error.message,
      studentId: req.user.uid,
      searchTerm: req.query.q
    });

    res.status(500).json({
      success: false,
      message: 'Failed to search messages'
    });
  }
});

module.exports = router;
