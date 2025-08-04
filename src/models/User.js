const { getFirebaseInstances } = require('../config/firebase');
const logger = require('../utils/logger');

class User {
  constructor(data) {
    this.uid = data.uid;
    this.email = data.email;
    this.firstName = data.firstName;
    this.lastName = data.lastName;
    this.role = data.role;
    this.isActive = data.isActive || true;
    this.isApproved = data.isApproved || false;
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
    this.profilePicture = data.profilePicture || null;
    this.phone = data.phone || null;
  }

  // Create a new user
  static async create(userData) {
    try {
      const { adminFirestore } = getFirebaseInstances();
      const user = new User(userData);
      
      await adminFirestore.collection('users').doc(user.uid).set({
        ...user,
        createdAt: new Date(),
        updatedAt: new Date()
      });

      logger.userAction('User created', user.uid, user.role, {
        email: user.email
      });

      return user;
    } catch (error) {
      logger.error('Error creating user', { error: error.message, userData });
      throw error;
    }
  }

  // Get user by ID
  static async getById(uid) {
    try {
      const { adminFirestore } = getFirebaseInstances();
      const doc = await adminFirestore.collection('users').doc(uid).get();
      
      if (!doc.exists) {
        return null;
      }

      return new User({ uid, ...doc.data() });
    } catch (error) {
      logger.error('Error getting user by ID', { error: error.message, uid });
      throw error;
    }
  }

  // Get user by email
  static async getByEmail(email) {
    try {
      const { adminFirestore } = getFirebaseInstances();
      const snapshot = await adminFirestore.collection('users')
        .where('email', '==', email)
        .limit(1)
        .get();
      
      if (snapshot.empty) {
        return null;
      }

      const doc = snapshot.docs[0];
      return new User({ uid: doc.id, ...doc.data() });
    } catch (error) {
      logger.error('Error getting user by email', { error: error.message, email });
      throw error;
    }
  }

  // Update user
  static async update(uid, updateData) {
    try {
      const { adminFirestore } = getFirebaseInstances();
      
      const updatePayload = {
        ...updateData,
        updatedAt: new Date()
      };

      await adminFirestore.collection('users').doc(uid).update(updatePayload);

      logger.userAction('User updated', uid, updateData.role || 'unknown', {
        updatedFields: Object.keys(updateData)
      });

      return await User.getById(uid);
    } catch (error) {
      logger.error('Error updating user', { error: error.message, uid, updateData });
      throw error;
    }
  }

  // Get all users with pagination
  static async getAll(role = null, limit = 10, offset = 0) {
    try {
      const { adminFirestore } = getFirebaseInstances();
      let query = adminFirestore.collection('users');
      
      if (role) {
        query = query.where('role', '==', role);
      }

      const snapshot = await query
        .orderBy('createdAt', 'desc')
        .limit(limit)
        .offset(offset)
        .get();

      const users = [];
      snapshot.forEach(doc => {
        users.push(new User({ uid: doc.id, ...doc.data() }));
      });

      return users;
    } catch (error) {
      logger.error('Error getting all users', { error: error.message, role, limit, offset });
      throw error;
    }
  }

  // Approve user (for admin)
  static async approve(uid) {
    try {
      const { adminFirestore } = getFirebaseInstances();
      
      await adminFirestore.collection('users').doc(uid).update({
        isApproved: true,
        updatedAt: new Date()
      });

      logger.userAction('User approved', uid, 'unknown');

      return await User.getById(uid);
    } catch (error) {
      logger.error('Error approving user', { error: error.message, uid });
      throw error;
    }
  }

  // Deactivate user
  static async deactivate(uid) {
    try {
      const { adminFirestore } = getFirebaseInstances();
      
      await adminFirestore.collection('users').doc(uid).update({
        isActive: false,
        updatedAt: new Date()
      });

      logger.userAction('User deactivated', uid, 'unknown');

      return await User.getById(uid);
    } catch (error) {
      logger.error('Error deactivating user', { error: error.message, uid });
      throw error;
    }
  }

  // Delete user
  static async delete(uid) {
    try {
      const { adminFirestore } = getFirebaseInstances();
      
      await adminFirestore.collection('users').doc(uid).delete();

      logger.userAction('User deleted', uid, 'unknown');

      return true;
    } catch (error) {
      logger.error('Error deleting user', { error: error.message, uid });
      throw error;
    }
  }

  // Search users
  static async search(searchTerm, role = null) {
    try {
      const { adminFirestore } = getFirebaseInstances();
      let query = adminFirestore.collection('users');
      
      if (role) {
        query = query.where('role', '==', role);
      }

      const snapshot = await query.get();
      const users = [];

      snapshot.forEach(doc => {
        const userData = doc.data();
        const fullName = `${userData.firstName} ${userData.lastName}`.toLowerCase();
        const email = userData.email.toLowerCase();
        const search = searchTerm.toLowerCase();

        if (fullName.includes(search) || email.includes(search)) {
          users.push(new User({ uid: doc.id, ...userData }));
        }
      });

      return users;
    } catch (error) {
      logger.error('Error searching users', { error: error.message, searchTerm, role });
      throw error;
    }
  }

  // Get user statistics
  static async getStats() {
    try {
      const { adminFirestore } = getFirebaseInstances();
      
      const allUsersSnapshot = await adminFirestore.collection('users').get();
      const studentsSnapshot = await adminFirestore.collection('users').where('role', '==', 'student').get();
      const teachersSnapshot = await adminFirestore.collection('users').where('role', '==', 'teacher').get();
      const pendingApprovalSnapshot = await adminFirestore.collection('users').where('isApproved', '==', false).get();

      return {
        total: allUsersSnapshot.size,
        students: studentsSnapshot.size,
        teachers: teachersSnapshot.size,
        pendingApproval: pendingApprovalSnapshot.size,
        active: allUsersSnapshot.docs.filter(doc => doc.data().isActive).length
      };
    } catch (error) {
      logger.error('Error getting user stats', { error: error.message });
      throw error;
    }
  }
}

module.exports = User;
