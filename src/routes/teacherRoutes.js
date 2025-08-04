const express = require('express');
const Teacher = require('../models/Teacher');
const Appointment = require('../models/Appointment');
const Message = require('../models/Message');
const logger = require('../utils/logger');
const { authenticateToken, requireTeacher } = require('../middleware/auth');
const { validateTeacherProfile, validateSchedule, validateMessage } = require('../middleware/validation');

const router = express.Router();

// Apply authentication and teacher authorization to all routes
router.use(authenticateToken);
router.use(requireTeacher);

// Dashboard - Get teacher statistics
router.get('/dashboard', async (req, res) => {
  try {
    const teacherId = req.user.uid;
    
    const [appointmentStats, unreadMessages, todayAppointments] = await Promise.all([
      Appointment.getStats(teacherId),
      Message.getUnreadCount(teacherId),
      Appointment.getByTeacherId(teacherId, 10, 0, 'approved')
    ]);

    // Filter today's appointments
    const today = new Date().toISOString().split('T')[0];
    const todayAppts = todayAppointments.filter(apt => apt.date === today);

    res.json({
      success: true,
      data: {
        appointments: appointmentStats,
        unreadMessages,
        todayAppointments: todayAppts.length,
        upcomingAppointments: todayAppts
      }
    });

  } catch (error) {
    logger.error('Error getting teacher dashboard data', {
      error: error.message,
      teacherId: req.user.uid
    });

    res.status(500).json({
      success: false,
      message: 'Failed to get dashboard data'
    });
  }
});

// Get/Update teacher profile
router.get('/profile', async (req, res) => {
  try {
    const teacher = await Teacher.getById(req.user.uid);
    
    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher profile not found'
      });
    }

    res.json({
      success: true,
      data: teacher
    });

  } catch (error) {
    logger.error('Error getting teacher profile', {
      error: error.message,
      teacherId: req.user.uid
    });

    res.status(500).json({
      success: false,
      message: 'Failed to get teacher profile'
    });
  }
});

router.put('/profile', validateTeacherProfile, async (req, res) => {
  try {
    const updateData = req.body;
    const teacher = await Teacher.update(req.user.uid, updateData);

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: teacher
    });

  } catch (error) {
    logger.error('Error updating teacher profile', {
      error: error.message,
      teacherId: req.user.uid,
      updateData
    });

    res.status(500).json({
      success: false,
      message: 'Failed to update profile'
    });
  }
});

// Manage schedule
router.get('/schedule', async (req, res) => {
  try {
    const schedule = await Teacher.getSchedule(req.user.uid);

    res.json({
      success: true,
      data: schedule
    });

  } catch (error) {
    logger.error('Error getting teacher schedule', {
      error: error.message,
      teacherId: req.user.uid
    });

    res.status(500).json({
      success: false,
      message: 'Failed to get schedule'
    });
  }
});

router.post('/schedule', validateSchedule, async (req, res) => {
  try {
    const { adminFirestore } = require('../config/firebase').getFirebaseInstances();
    const scheduleData = {
      ...req.body,
      teacherId: req.user.uid,
      createdAt: new Date()
    };

    const scheduleRef = await adminFirestore.collection('schedules').add(scheduleData);

    logger.userAction('Schedule created', req.user.uid, 'teacher', {
      scheduleId: scheduleRef.id,
      dayOfWeek: scheduleData.dayOfWeek,
      startTime: scheduleData.startTime,
      endTime: scheduleData.endTime
    });

    res.status(201).json({
      success: true,
      message: 'Schedule created successfully',
      data: {
        id: scheduleRef.id,
        ...scheduleData
      }
    });

  } catch (error) {
    logger.error('Error creating schedule', {
      error: error.message,
      teacherId: req.user.uid,
      scheduleData: req.body
    });

    res.status(500).json({
      success: false,
      message: 'Failed to create schedule'
    });
  }
});

router.put('/schedule/:scheduleId', validateSchedule, async (req, res) => {
  try {
    const { scheduleId } = req.params;
    const { adminFirestore } = require('../config/firebase').getFirebaseInstances();
    
    const updateData = {
      ...req.body,
      updatedAt: new Date()
    };

    await adminFirestore.collection('schedules').doc(scheduleId).update(updateData);

    logger.userAction('Schedule updated', req.user.uid, 'teacher', {
      scheduleId,
      updatedFields: Object.keys(req.body)
    });

    res.json({
      success: true,
      message: 'Schedule updated successfully'
    });

  } catch (error) {
    logger.error('Error updating schedule', {
      error: error.message,
      teacherId: req.user.uid,
      scheduleId: req.params.scheduleId
    });

    res.status(500).json({
      success: false,
      message: 'Failed to update schedule'
    });
  }
});

router.delete('/schedule/:scheduleId', async (req, res) => {
  try {
    const { scheduleId } = req.params;
    const { adminFirestore } = require('../config/firebase').getFirebaseInstances();
    
    await adminFirestore.collection('schedules').doc(scheduleId).delete();

    logger.userAction('Schedule deleted', req.user.uid, 'teacher', {
      scheduleId
    });

    res.json({
      success: true,
      message: 'Schedule deleted successfully'
    });

  } catch (error) {
    logger.error('Error deleting schedule', {
      error: error.message,
      teacherId: req.user.uid,
      scheduleId: req.params.scheduleId
    });

    res.status(500).json({
      success: false,
      message: 'Failed to delete schedule'
    });
  }
});

// Manage appointments
router.get('/appointments', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status
    } = req.query;

    const offset = (page - 1) * limit;
    const appointments = await Appointment.getByTeacherId(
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
    logger.error('Error getting teacher appointments', {
      error: error.message,
      teacherId: req.user.uid
    });

    res.status(500).json({
      success: false,
      message: 'Failed to get appointments'
    });
  }
});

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

    if (appointment.teacherId !== req.user.uid) {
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
      teacherId: req.user.uid,
      appointmentId: req.params.appointmentId
    });

    res.status(500).json({
      success: false,
      message: 'Failed to get appointment details'
    });
  }
});

// Approve appointment
router.put('/appointments/:appointmentId/approve', async (req, res) => {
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

    if (appointment.teacherId !== req.user.uid) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access to appointment'
      });
    }

    // Check for conflicts
    const conflicts = await Appointment.checkConflicts(
      appointment.teacherId,
      appointment.date,
      appointment.time,
      appointment.duration,
      appointmentId
    );

    if (conflicts.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Time slot conflicts with existing appointments',
        conflicts
      });
    }

    const updatedAppointment = await Appointment.approve(appointmentId, notes);

    res.json({
      success: true,
      message: 'Appointment approved successfully',
      data: updatedAppointment
    });

  } catch (error) {
    logger.error('Error approving appointment', {
      error: error.message,
      teacherId: req.user.uid,
      appointmentId: req.params.appointmentId
    });

    res.status(500).json({
      success: false,
      message: 'Failed to approve appointment'
    });
  }
});

// Reject appointment
router.put('/appointments/:appointmentId/reject', async (req, res) => {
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

    if (appointment.teacherId !== req.user.uid) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access to appointment'
      });
    }

    const updatedAppointment = await Appointment.reject(appointmentId, notes);

    res.json({
      success: true,
      message: 'Appointment rejected successfully',
      data: updatedAppointment
    });

  } catch (error) {
    logger.error('Error rejecting appointment', {
      error: error.message,
      teacherId: req.user.uid,
      appointmentId: req.params.appointmentId
    });

    res.status(500).json({
      success: false,
      message: 'Failed to reject appointment'
    });
  }
});

// Complete appointment
router.put('/appointments/:appointmentId/complete', async (req, res) => {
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

    if (appointment.teacherId !== req.user.uid) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access to appointment'
      });
    }

    const updatedAppointment = await Appointment.complete(appointmentId, notes);

    res.json({
      success: true,
      message: 'Appointment completed successfully',
      data: updatedAppointment
    });

  } catch (error) {
    logger.error('Error completing appointment', {
      error: error.message,
      teacherId: req.user.uid,
      appointmentId: req.params.appointmentId
    });

    res.status(500).json({
      success: false,
      message: 'Failed to complete appointment'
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
    logger.error('Error getting teacher messages', {
      error: error.message,
      teacherId: req.user.uid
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

    const message = await Message.create(messageData);

    res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      data: message
    });

  } catch (error) {
    logger.error('Error sending message', {
      error: error.message,
      teacherId: req.user.uid,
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
      teacherId: req.user.uid,
      messageId: req.params.messageId
    });

    res.status(500).json({
      success: false,
      message: 'Failed to mark message as read'
    });
  }
});

// Update availability status
router.put('/availability', async (req, res) => {
  try {
    const { isAvailable } = req.body;
    
    if (typeof isAvailable !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'isAvailable must be a boolean value'
      });
    }

    const teacher = await Teacher.updateAvailability(req.user.uid, isAvailable);

    res.json({
      success: true,
      message: `Availability ${isAvailable ? 'enabled' : 'disabled'} successfully`,
      data: teacher
    });

  } catch (error) {
    logger.error('Error updating teacher availability', {
      error: error.message,
      teacherId: req.user.uid,
      isAvailable: req.body.isAvailable
    });

    res.status(500).json({
      success: false,
      message: 'Failed to update availability'
    });
  }
});

module.exports = router;
