const express = require('express');
const { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword } = require('firebase/auth');
const { getFirebaseInstances } = require('../config/firebase');
const User = require('../models/User');
const Teacher = require('../models/Teacher');
const logger = require('../utils/logger');
const { validateUserRegistration, validateUserLogin } = require('../middleware/validation');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Register new user
router.post('/register', validateUserRegistration, async (req, res) => {
  try {
    const { email, password, firstName, lastName, role, ...additionalData } = req.body;
    
    // Check if user already exists
    const existingUser = await User.getByEmail(email);
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    // Create Firebase auth user
    const { auth } = getFirebaseInstances();
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCredential.user;

    // Create user in database
    const userData = {
      uid: firebaseUser.uid,
      email: email.toLowerCase(),
      firstName,
      lastName,
      role,
      isApproved: role === 'student' // Students auto-approved, teachers need admin approval
    };

    const user = await User.create(userData);

    // If teacher, create teacher profile
    if (role === 'teacher' && additionalData.department && additionalData.subject) {
      await Teacher.create({
        uid: firebaseUser.uid,
        department: additionalData.department,
        subject: additionalData.subject,
        qualification: additionalData.qualification || '',
        experience: additionalData.experience || 0,
        bio: additionalData.bio || ''
      });
    }

    logger.authEvent('User registered', firebaseUser.uid, role, true, {
      email: email.toLowerCase()
    });

    res.status(201).json({
      success: true,
      message: role === 'teacher' 
        ? 'Registration successful. Please wait for admin approval.' 
        : 'Registration successful. You can now login.',
      user: {
        uid: user.uid,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        isApproved: user.isApproved
      }
    });

  } catch (error) {
    logger.error('Registration failed', {
      error: error.message,
      email: req.body.email,
      role: req.body.role
    });

    // Handle specific Firebase errors
    let message = 'Registration failed';
    if (error.code === 'auth/email-already-in-use') {
      message = 'Email address is already in use';
    } else if (error.code === 'auth/weak-password') {
      message = 'Password is too weak';
    } else if (error.code === 'auth/invalid-email') {
      message = 'Invalid email address';
    }

    res.status(400).json({
      success: false,
      message,
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Login user
router.post('/login', validateUserLogin, async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Sign in with Firebase
    const { auth } = getFirebaseInstances();
    const userCredential = await signInWithEmailAndPassword(auth, email.toLowerCase(), password);
    const firebaseUser = userCredential.user;

    // Get user data from database
    const user = await User.getById(firebaseUser.uid);
    
    if (!user) {
      logger.authEvent('Login failed - user not found in database', firebaseUser.uid, 'unknown', false);
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (!user.isActive) {
      logger.authEvent('Login failed - user deactivated', user.uid, user.role, false);
      return res.status(403).json({
        success: false,
        message: 'Account has been deactivated'
      });
    }

    if (!user.isApproved && user.role === 'teacher') {
      logger.authEvent('Login failed - teacher not approved', user.uid, user.role, false);
      return res.status(403).json({
        success: false,
        message: 'Account is pending approval from admin'
      });
    }

    // Get ID token
    const idToken = await firebaseUser.getIdToken();

    // Get additional profile data based on role
    let profileData = {};
    if (user.role === 'teacher') {
      const teacherProfile = await Teacher.getById(user.uid);
      profileData = teacherProfile || {};
    }

    logger.authEvent('User logged in', user.uid, user.role, true);

    res.json({
      success: true,
      message: 'Login successful',
      token: idToken,
      user: {
        uid: user.uid,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        isApproved: user.isApproved,
        profilePicture: user.profilePicture,
        ...profileData
      }
    });

  } catch (error) {
    logger.error('Login failed', {
      error: error.message,
      email: req.body.email
    });

    // Handle specific Firebase errors
    let message = 'Login failed';
    if (error.code === 'auth/user-not-found') {
      message = 'No account found with this email address';
    } else if (error.code === 'auth/wrong-password') {
      message = 'Incorrect password';
    } else if (error.code === 'auth/invalid-email') {
      message = 'Invalid email address';
    } else if (error.code === 'auth/too-many-requests') {
      message = 'Too many failed login attempts. Please try again later.';
    }

    res.status(401).json({
      success: false,
      message,
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get current user profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const user = await User.getById(req.user.uid);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get additional profile data based on role
    let profileData = {};
    if (user.role === 'teacher') {
      const teacherProfile = await Teacher.getById(user.uid);
      profileData = teacherProfile || {};
    }

    res.json({
      success: true,
      user: {
        uid: user.uid,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        isApproved: user.isApproved,
        isActive: user.isActive,
        profilePicture: user.profilePicture,
        phone: user.phone,
        createdAt: user.createdAt,
        ...profileData
      }
    });

  } catch (error) {
    logger.error('Error getting user profile', {
      error: error.message,
      userId: req.user.uid
    });

    res.status(500).json({
      success: false,
      message: 'Failed to get user profile'
    });
  }
});

// Update user profile
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const { firstName, lastName, phone, profilePicture } = req.body;
    
    // Update user data
    const updateData = {};
    if (firstName) updateData.firstName = firstName;
    if (lastName) updateData.lastName = lastName;
    if (phone) updateData.phone = phone;
    if (profilePicture) updateData.profilePicture = profilePicture;

    const updatedUser = await User.update(req.user.uid, updateData);

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        uid: updatedUser.uid,
        email: updatedUser.email,
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        role: updatedUser.role,
        phone: updatedUser.phone,
        profilePicture: updatedUser.profilePicture
      }
    });

  } catch (error) {
    logger.error('Error updating user profile', {
      error: error.message,
      userId: req.user.uid
    });

    res.status(500).json({
      success: false,
      message: 'Failed to update profile'
    });
  }
});

// Logout user (client-side mainly, but we can log the event)
router.post('/logout', authenticateToken, async (req, res) => {
  try {
    logger.authEvent('User logged out', req.user.uid, req.user.role, true);

    res.json({
      success: true,
      message: 'Logout successful'
    });

  } catch (error) {
    logger.error('Error during logout', {
      error: error.message,
      userId: req.user.uid
    });

    res.status(500).json({
      success: false,
      message: 'Logout failed'
    });
  }
});

// Refresh token (get new ID token)
router.post('/refresh', authenticateToken, async (req, res) => {
  try {
    const { auth } = getFirebaseInstances();
    const currentUser = auth.currentUser;
    
    if (!currentUser) {
      return res.status(401).json({
        success: false,
        message: 'No authenticated user found'
      });
    }

    const newToken = await currentUser.getIdToken(true); // Force refresh

    res.json({
      success: true,
      token: newToken
    });

  } catch (error) {
    logger.error('Error refreshing token', {
      error: error.message,
      userId: req.user.uid
    });

    res.status(500).json({
      success: false,
      message: 'Failed to refresh token'
    });
  }
});

module.exports = router;
