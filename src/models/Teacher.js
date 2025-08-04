const { getFirebaseInstances } = require('../config/firebase');
const logger = require('../utils/logger');

class Teacher {
  constructor(data) {
    this.uid = data.uid;
    this.department = data.department;
    this.subject = data.subject;
    this.qualification = data.qualification || '';
    this.experience = data.experience || 0;
    this.bio = data.bio || '';
    this.rating = data.rating || 0;
    this.totalRatings = data.totalRatings || 0;
    this.isAvailable = data.isAvailable !== undefined ? data.isAvailable : true;
    this.officeLocation = data.officeLocation || '';
    this.consultationHours = data.consultationHours || [];
    this.specializations = data.specializations || [];
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  // Create teacher profile
  static async create(teacherData) {
    try {
      const { adminFirestore } = getFirebaseInstances();
      const teacher = new Teacher(teacherData);
      
      await adminFirestore.collection('teachers').doc(teacher.uid).set({
        ...teacher,
        createdAt: new Date(),
        updatedAt: new Date()
      });

      logger.userAction('Teacher profile created', teacher.uid, 'teacher', {
        department: teacher.department,
        subject: teacher.subject
      });

      return teacher;
    } catch (error) {
      logger.error('Error creating teacher profile', { error: error.message, teacherData });
      throw error;
    }
  }

  // Get teacher by ID
  static async getById(uid) {
    try {
      const { adminFirestore } = getFirebaseInstances();
      const doc = await adminFirestore.collection('teachers').doc(uid).get();
      
      if (!doc.exists) {
        return null;
      }

      return new Teacher({ uid, ...doc.data() });
    } catch (error) {
      logger.error('Error getting teacher by ID', { error: error.message, uid });
      throw error;
    }
  }

  // Update teacher profile
  static async update(uid, updateData) {
    try {
      const { adminFirestore } = getFirebaseInstances();
      
      const updatePayload = {
        ...updateData,
        updatedAt: new Date()
      };

      await adminFirestore.collection('teachers').doc(uid).update(updatePayload);

      logger.userAction('Teacher profile updated', uid, 'teacher', {
        updatedFields: Object.keys(updateData)
      });

      return await Teacher.getById(uid);
    } catch (error) {
      logger.error('Error updating teacher profile', { error: error.message, uid, updateData });
      throw error;
    }
  }

  // Get all teachers with pagination
  static async getAll(limit = 10, offset = 0, filters = {}) {
    try {
      const { adminFirestore } = getFirebaseInstances();
      let query = adminFirestore.collection('teachers');
      
      // Apply filters
      if (filters.department) {
        query = query.where('department', '==', filters.department);
      }
      
      if (filters.subject) {
        query = query.where('subject', '==', filters.subject);
      }
      
      if (filters.isAvailable !== undefined) {
        query = query.where('isAvailable', '==', filters.isAvailable);
      }

      const snapshot = await query
        .orderBy('rating', 'desc')
        .limit(limit)
        .offset(offset)
        .get();

      const teachers = [];
      for (const doc of snapshot.docs) {
        const teacherData = doc.data();
        // Get user data for teacher
        const userDoc = await adminFirestore.collection('users').doc(doc.id).get();
        const userData = userDoc.exists ? userDoc.data() : {};
        
        teachers.push({
          ...new Teacher({ uid: doc.id, ...teacherData }),
          firstName: userData.firstName,
          lastName: userData.lastName,
          email: userData.email,
          profilePicture: userData.profilePicture
        });
      }

      return teachers;
    } catch (error) {
      logger.error('Error getting all teachers', { error: error.message, limit, offset, filters });
      throw error;
    }
  }

  // Search teachers
  static async search(searchTerm, filters = {}) {
    try {
      const { adminFirestore } = getFirebaseInstances();
      
      // Get all teachers first (since Firestore doesn't support text search)
      let query = adminFirestore.collection('teachers');
      
      if (filters.department) {
        query = query.where('department', '==', filters.department);
      }
      
      if (filters.isAvailable !== undefined) {
        query = query.where('isAvailable', '==', filters.isAvailable);
      }

      const snapshot = await query.get();
      const teachers = [];
      const search = searchTerm.toLowerCase();

      for (const doc of snapshot.docs) {
        const teacherData = doc.data();
        
        // Get user data for teacher
        const userDoc = await adminFirestore.collection('users').doc(doc.id).get();
        const userData = userDoc.exists ? userDoc.data() : {};
        
        // Search in multiple fields
        const searchableText = [
          userData.firstName || '',
          userData.lastName || '',
          teacherData.department || '',
          teacherData.subject || '',
          teacherData.specializations?.join(' ') || '',
          teacherData.bio || ''
        ].join(' ').toLowerCase();

        if (searchableText.includes(search)) {
          teachers.push({
            ...new Teacher({ uid: doc.id, ...teacherData }),
            firstName: userData.firstName,
            lastName: userData.lastName,
            email: userData.email,
            profilePicture: userData.profilePicture
          });
        }
      }

      // Sort by rating
      teachers.sort((a, b) => b.rating - a.rating);

      return teachers;
    } catch (error) {
      logger.error('Error searching teachers', { error: error.message, searchTerm, filters });
      throw error;
    }
  }

  // Get teacher's schedule
  static async getSchedule(uid) {
    try {
      const { adminFirestore } = getFirebaseInstances();
      const snapshot = await adminFirestore.collection('schedules')
        .where('teacherId', '==', uid)
        .orderBy('dayOfWeek')
        .get();

      const schedule = [];
      snapshot.forEach(doc => {
        schedule.push({ id: doc.id, ...doc.data() });
      });

      return schedule;
    } catch (error) {
      logger.error('Error getting teacher schedule', { error: error.message, uid });
      throw error;
    }
  }

  // Update teacher availability
  static async updateAvailability(uid, isAvailable) {
    try {
      const { adminFirestore } = getFirebaseInstances();
      
      await adminFirestore.collection('teachers').doc(uid).update({
        isAvailable: isAvailable,
        updatedAt: new Date()
      });

      logger.userAction('Teacher availability updated', uid, 'teacher', {
        isAvailable
      });

      return await Teacher.getById(uid);
    } catch (error) {
      logger.error('Error updating teacher availability', { error: error.message, uid, isAvailable });
      throw error;
    }
  }

  // Update teacher rating
  static async updateRating(uid, newRating) {
    try {
      const { adminFirestore } = getFirebaseInstances();
      const teacher = await Teacher.getById(uid);
      
      if (!teacher) {
        throw new Error('Teacher not found');
      }

      const totalRatings = teacher.totalRatings + 1;
      const currentTotal = teacher.rating * teacher.totalRatings;
      const newAverageRating = (currentTotal + newRating) / totalRatings;

      await adminFirestore.collection('teachers').doc(uid).update({
        rating: parseFloat(newAverageRating.toFixed(2)),
        totalRatings: totalRatings,
        updatedAt: new Date()
      });

      logger.userAction('Teacher rating updated', uid, 'teacher', {
        newRating,
        newAverageRating: newAverageRating.toFixed(2),
        totalRatings
      });

      return await Teacher.getById(uid);
    } catch (error) {
      logger.error('Error updating teacher rating', { error: error.message, uid, newRating });
      throw error;
    }
  }

  // Get departments
  static async getDepartments() {
    try {
      const { adminFirestore } = getFirebaseInstances();
      const snapshot = await adminFirestore.collection('teachers').get();
      
      const departments = new Set();
      snapshot.forEach(doc => {
        const data = doc.data();
        if (data.department) {
          departments.add(data.department);
        }
      });

      return Array.from(departments).sort();
    } catch (error) {
      logger.error('Error getting departments', { error: error.message });
      throw error;
    }
  }

  // Get subjects
  static async getSubjects() {
    try {
      const { adminFirestore } = getFirebaseInstances();
      const snapshot = await adminFirestore.collection('teachers').get();
      
      const subjects = new Set();
      snapshot.forEach(doc => {
        const data = doc.data();
        if (data.subject) {
          subjects.add(data.subject);
        }
      });

      return Array.from(subjects).sort();
    } catch (error) {
      logger.error('Error getting subjects', { error: error.message });
      throw error;
    }
  }

  // Delete teacher profile
  static async delete(uid) {
    try {
      const { adminFirestore } = getFirebaseInstances();
      
      await adminFirestore.collection('teachers').doc(uid).delete();

      logger.userAction('Teacher profile deleted', uid, 'teacher');

      return true;
    } catch (error) {
      logger.error('Error deleting teacher profile', { error: error.message, uid });
      throw error;
    }
  }
}

module.exports = Teacher;
