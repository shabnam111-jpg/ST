const express = require('express');
const User = require('../models/User');
const Teacher = require('../models/Teacher');
const Appointment = require('../models/Appointment');
const Message = require('../models/Message');
const logger = require('../utils/logger');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { validateTeacherProfile } = require('../middleware/validation');

const router = express.Router();

// Apply authentication and admin authorization to all routes
router.use(authenticateToken);
router.use(requireAdmin);

// Dashboard - Get system statistics
router.get('/dashboard', async (req, res) => {
  try {
    const [userStats, appointmentStats, messageStats] = await Promise.all([
      User.getStats(),
      Appointment.getStats(),
      Message.getStats()
    ]);

    res.json({
      success: true,
      data: {
        users: userStats,
        appointments: appointmentStats,
        messages: messageStats
      }
    });

  } catch (error) {
    logger.error('Error getting admin dashboard data', {
      error: error.message,
      adminId: req.user.uid
    });

    res.status(500).json({
      success: false,
      message: 'Failed to get dashboard data'
    });
  }
});

// Get all users with pagination and filters
router.get('/users', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      role,
      search,
      isApproved,
      isActive
    } = req.query;

    const offset = (page - 1) * limit;
    let users;

    if (search) {
      users = await User.search(search, role);
    } else {
      users = await User.getAll(role, parseInt(limit), offset);
    }

    // Apply additional filters
    if (isApproved !== undefined) {
      users = users.filter(user => user.isApproved === (isApproved === 'true'));
    }

    if (isActive !== undefined) {
      users = users.filter(user => user.isActive === (isActive === 'true'));
    }

    res.json({
      success: true,
      data: users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: users.length
      }
    });

  } catch (error) {
    logger.error('Error getting users list', {
      error: error.message,
      adminId: req.user.uid
    });

    res.status(500).json({
      success: false,
      message: 'Failed to get users list'
    });
  }
});

// Get specific user details
router.get('/users/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.getById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get additional data based on role
    let additionalData = {};
    if (user.role === 'teacher') {
      const teacherProfile = await Teacher.getById(userId);
      additionalData.teacherProfile = teacherProfile;
      
      // Get teacher's appointment statistics
      const appointmentStats = await Appointment.getStats(userId);
      additionalData.appointmentStats = appointmentStats;
    } else if (user.role === 'student') {
      // Get student's appointment statistics
      const appointmentStats = await Appointment.getStats(null, userId);
      additionalData.appointmentStats = appointmentStats;
    }

    res.json({
      success: true,
      data: {
        ...user,
        ...additionalData
      }
    });

  } catch (error) {
    logger.error('Error getting user details', {
      error: error.message,
      userId: req.params.userId,
      adminId: req.user.uid
    });

    res.status(500).json({
      success: false,
      message: 'Failed to get user details'
    });
  }
});

// Approve user (mainly for teachers)
router.put('/users/:userId/approve', async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.approve(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    logger.userAction('User approved by admin', userId, user.role, {
      adminId: req.user.uid
    });

    res.json({
      success: true,
      message: 'User approved successfully',
      data: user
    });

  } catch (error) {
    logger.error('Error approving user', {
      error: error.message,
      userId: req.params.userId,
      adminId: req.user.uid
    });

    res.status(500).json({
      success: false,
      message: 'Failed to approve user'
    });
  }
});

// Deactivate user
router.put('/users/:userId/deactivate', async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.deactivate(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    logger.userAction('User deactivated by admin', userId, user.role, {
      adminId: req.user.uid
    });

    res.json({
      success: true,
      message: 'User deactivated successfully',
      data: user
    });

  } catch (error) {
    logger.error('Error deactivating user', {
      error: error.message,
      userId: req.params.userId,
      adminId: req.user.uid
    });

    res.status(500).json({
      success: false,
      message: 'Failed to deactivate user'
    });
  }
});

// Reactivate user
router.put('/users/:userId/reactivate', async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.update(userId, { isActive: true });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    logger.userAction('User reactivated by admin', userId, user.role, {
      adminId: req.user.uid
    });

    res.json({
      success: true,
      message: 'User reactivated successfully',
      data: user
    });

  } catch (error) {
    logger.error('Error reactivating user', {
      error: error.message,
      userId: req.params.userId,
      adminId: req.user.uid
    });

    res.status(500).json({
      success: false,
      message: 'Failed to reactivate user'
    });
  }
});

// Delete user
router.delete('/users/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.getById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Delete teacher profile if exists
    if (user.role === 'teacher') {
      await Teacher.delete(userId);
    }

    await User.delete(userId);

    logger.userAction('User deleted by admin', userId, user.role, {
      adminId: req.user.uid
    });

    res.json({
      success: true,
      message: 'User deleted successfully'
    });

  } catch (error) {
    logger.error('Error deleting user', {
      error: error.message,
      userId: req.params.userId,
      adminId: req.user.uid
    });

    res.status(500).json({
      success: false,
      message: 'Failed to delete user'
    });
  }
});

// Add new teacher
router.post('/teachers', validateTeacherProfile, async (req, res) => {
  try {
    const {
      email,
      firstName,
      lastName,
      department,
      subject,
      qualification,
      experience,
      bio
    } = req.body;

    // This would typically require creating a Firebase user first
    // For now, we'll assume the user already exists
    const existingUser = await User.getByEmail(email);
    
    if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: 'User must be registered first'
      });
    }

    if (existingUser.role !== 'teacher') {
      return res.status(400).json({
        success: false,
        message: 'User must have teacher role'
      });
    }

    // Create teacher profile
    const teacher = await Teacher.create({
      uid: existingUser.uid,
      department,
      subject,
      qualification,
      experience,
      bio
    });

    // Approve the teacher
    await User.approve(existingUser.uid);

    logger.userAction('Teacher added by admin', existingUser.uid, 'teacher', {
      adminId: req.user.uid,
      department,
      subject
    });

    res.status(201).json({
      success: true,
      message: 'Teacher added successfully',
      data: teacher
    });

  } catch (error) {
    logger.error('Error adding teacher', {
      error: error.message,
      adminId: req.user.uid
    });

    res.status(500).json({
      success: false,
      message: 'Failed to add teacher'
    });
  }
});

// Update teacher profile
router.put('/teachers/:teacherId', validateTeacherProfile, async (req, res) => {
  try {
    const { teacherId } = req.params;
    const updateData = req.body;

    const teacher = await Teacher.update(teacherId, updateData);

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found'
      });
    }

    logger.userAction('Teacher updated by admin', teacherId, 'teacher', {
      adminId: req.user.uid,
      updatedFields: Object.keys(updateData)
    });

    res.json({
      success: true,
      message: 'Teacher updated successfully',
      data: teacher
    });

  } catch (error) {
    logger.error('Error updating teacher', {
      error: error.message,
      teacherId: req.params.teacherId,
      adminId: req.user.uid
    });

    res.status(500).json({
      success: false,
      message: 'Failed to update teacher'
    });
  }
});

// Get all appointments with filters
router.get('/appointments', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      teacherId,
      studentId
    } = req.query;

    const offset = (page - 1) * limit;
    const filters = {};
    
    if (status) filters.status = status;
    if (teacherId) filters.teacherId = teacherId;
    if (studentId) filters.studentId = studentId;

    const appointments = await Appointment.getAll(parseInt(limit), offset, filters);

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
    logger.error('Error getting appointments list', {
      error: error.message,
      adminId: req.user.uid
    });

    res.status(500).json({
      success: false,
      message: 'Failed to get appointments list'
    });
  }
});

// Get system logs (simplified version)
router.get('/logs', async (req, res) => {
  try {
    const { level = 'info', limit = 50 } = req.query;
    
    // This would typically read from log files
    // For now, return a placeholder response
    res.json({
      success: true,
      message: 'Log viewing feature - check server logs directory',
      data: {
        logLevel: level,
        limit: parseInt(limit),
        note: 'Logs are stored in the logs/ directory on the server'
      }
    });

  } catch (error) {
    logger.error('Error getting system logs', {
      error: error.message,
      adminId: req.user.uid
    });

    res.status(500).json({
      success: false,
      message: 'Failed to get system logs'
    });
  }
});

// Get system health check
router.get('/health', async (req, res) => {
  try {
    const health = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      database: 'connected', // Would check Firebase connectivity
      services: {
        firebase: 'connected',
        authentication: 'active',
        logging: 'active'
      }
    };

    res.json({
      success: true,
      data: health
    });

  } catch (error) {
    logger.error('Error getting system health', {
      error: error.message,
      adminId: req.user.uid
    });

    res.status(500).json({
      success: false,
      message: 'Failed to get system health'
    });
  }
});

module.exports = router;
