const jwt = require('jsonwebtoken');
const { getFirebaseInstances } = require('../config/firebase');
const logger = require('../utils/logger');

const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      logger.warn('Authentication attempt without token', {
        ip: req.ip,
        userAgent: req.get('User-Agent')
      });
      return res.status(401).json({
        success: false,
        message: 'Access token required'
      });
    }

    // Verify Firebase token
    const { admin } = getFirebaseInstances();
    const decodedToken = await admin.auth().verifyIdToken(token);
    
    // Add user info to request
    req.user = {
      uid: decodedToken.uid,
      email: decodedToken.email,
      role: decodedToken.role || 'student' // Default role
    };

    logger.userAction('Token verified', req.user.uid, req.user.role);
    next();
    
  } catch (error) {
    logger.error('Token verification failed', {
      error: error.message,
      ip: req.ip,
      userAgent: req.get('User-Agent')
    });
    
    return res.status(403).json({
      success: false,
      message: 'Invalid or expired token'
    });
  }
};

const authorizeRole = (allowedRoles) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required'
        });
      }

      // Get user role from database
      const { adminFirestore } = getFirebaseInstances();
      const userDoc = await adminFirestore.collection('users').doc(req.user.uid).get();
      
      if (!userDoc.exists) {
        logger.warn('User document not found', {
          userId: req.user.uid
        });
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      const userData = userDoc.data();
      const userRole = userData.role;

      if (!allowedRoles.includes(userRole)) {
        logger.warn('Unauthorized access attempt', {
          userId: req.user.uid,
          userRole,
          requiredRoles: allowedRoles,
          route: req.path
        });
        
        return res.status(403).json({
          success: false,
          message: 'Insufficient permissions'
        });
      }

      req.user.role = userRole;
      req.user.userData = userData;
      next();
      
    } catch (error) {
      logger.error('Role authorization failed', {
        error: error.message,
        userId: req.user?.uid
      });
      
      return res.status(500).json({
        success: false,
        message: 'Authorization check failed'
      });
    }
  };
};

// Middleware to check if user is admin
const requireAdmin = authorizeRole(['admin']);

// Middleware to check if user is teacher
const requireTeacher = authorizeRole(['teacher']);

// Middleware to check if user is student
const requireStudent = authorizeRole(['student']);

// Middleware to check if user is teacher or admin
const requireTeacherOrAdmin = authorizeRole(['teacher', 'admin']);

// Middleware to check if user is student or teacher
const requireStudentOrTeacher = authorizeRole(['student', 'teacher']);

module.exports = {
  authenticateToken,
  authorizeRole,
  requireAdmin,
  requireTeacher,
  requireStudent,
  requireTeacherOrAdmin,
  requireStudentOrTeacher
};
