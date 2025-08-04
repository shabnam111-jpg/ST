const { getFirebaseInstances } = require('../config/firebase');
const logger = require('../utils/logger');

class Appointment {
  constructor(data) {
    this.id = data.id;
    this.studentId = data.studentId;
    this.teacherId = data.teacherId;
    this.date = data.date;
    this.time = data.time;
    this.duration = data.duration || 30; // minutes
    this.purpose = data.purpose;
    this.status = data.status || 'pending'; // pending, approved, rejected, completed, cancelled
    this.notes = data.notes || '';
    this.meetingLink = data.meetingLink || '';
    this.rating = data.rating || null;
    this.feedback = data.feedback || '';
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  // Create new appointment
  static async create(appointmentData) {
    try {
      const { adminFirestore } = getFirebaseInstances();
      const appointmentRef = adminFirestore.collection('appointments').doc();
      
      const appointment = new Appointment({
        id: appointmentRef.id,
        ...appointmentData
      });

      await appointmentRef.set({
        ...appointment,
        createdAt: new Date(),
        updatedAt: new Date()
      });

      logger.appointmentEvent('Appointment created', appointment.id, appointment.studentId, appointment.teacherId, {
        date: appointment.date,
        time: appointment.time,
        purpose: appointment.purpose
      });

      return appointment;
    } catch (error) {
      logger.error('Error creating appointment', { error: error.message, appointmentData });
      throw error;
    }
  }

  // Get appointment by ID
  static async getById(id) {
    try {
      const { adminFirestore } = getFirebaseInstances();
      const doc = await adminFirestore.collection('appointments').doc(id).get();
      
      if (!doc.exists) {
        return null;
      }

      return new Appointment({ id, ...doc.data() });
    } catch (error) {
      logger.error('Error getting appointment by ID', { error: error.message, id });
      throw error;
    }
  }

  // Update appointment
  static async update(id, updateData) {
    try {
      const { adminFirestore } = getFirebaseInstances();
      
      const updatePayload = {
        ...updateData,
        updatedAt: new Date()
      };

      await adminFirestore.collection('appointments').doc(id).update(updatePayload);

      const appointment = await Appointment.getById(id);
      
      logger.appointmentEvent('Appointment updated', id, appointment.studentId, appointment.teacherId, {
        updatedFields: Object.keys(updateData)
      });

      return appointment;
    } catch (error) {
      logger.error('Error updating appointment', { error: error.message, id, updateData });
      throw error;
    }
  }

  // Get appointments by student ID
  static async getByStudentId(studentId, limit = 10, offset = 0, status = null) {
    try {
      const { adminFirestore } = getFirebaseInstances();
      let query = adminFirestore.collection('appointments')
        .where('studentId', '==', studentId);
      
      if (status) {
        query = query.where('status', '==', status);
      }

      const snapshot = await query
        .orderBy('date', 'desc')
        .limit(limit)
        .offset(offset)
        .get();

      const appointments = [];
      for (const doc of snapshot.docs) {
        const appointmentData = doc.data();
        
        // Get teacher details
        const teacherDoc = await adminFirestore.collection('users').doc(appointmentData.teacherId).get();
        const teacherUserData = teacherDoc.exists ? teacherDoc.data() : {};
        
        const teacherProfileDoc = await adminFirestore.collection('teachers').doc(appointmentData.teacherId).get();
        const teacherProfileData = teacherProfileDoc.exists ? teacherProfileDoc.data() : {};

        appointments.push({
          ...new Appointment({ id: doc.id, ...appointmentData }),
          teacher: {
            firstName: teacherUserData.firstName,
            lastName: teacherUserData.lastName,
            email: teacherUserData.email,
            department: teacherProfileData.department,
            subject: teacherProfileData.subject
          }
        });
      }

      return appointments;
    } catch (error) {
      logger.error('Error getting appointments by student ID', { error: error.message, studentId, limit, offset, status });
      throw error;
    }
  }

  // Get appointments by teacher ID
  static async getByTeacherId(teacherId, limit = 10, offset = 0, status = null) {
    try {
      const { adminFirestore } = getFirebaseInstances();
      let query = adminFirestore.collection('appointments')
        .where('teacherId', '==', teacherId);
      
      if (status) {
        query = query.where('status', '==', status);
      }

      const snapshot = await query
        .orderBy('date', 'desc')
        .limit(limit)
        .offset(offset)
        .get();

      const appointments = [];
      for (const doc of snapshot.docs) {
        const appointmentData = doc.data();
        
        // Get student details
        const studentDoc = await adminFirestore.collection('users').doc(appointmentData.studentId).get();
        const studentData = studentDoc.exists ? studentDoc.data() : {};

        appointments.push({
          ...new Appointment({ id: doc.id, ...appointmentData }),
          student: {
            firstName: studentData.firstName,
            lastName: studentData.lastName,
            email: studentData.email
          }
        });
      }

      return appointments;
    } catch (error) {
      logger.error('Error getting appointments by teacher ID', { error: error.message, teacherId, limit, offset, status });
      throw error;
    }
  }

  // Get all appointments (for admin)
  static async getAll(limit = 10, offset = 0, filters = {}) {
    try {
      const { adminFirestore } = getFirebaseInstances();
      let query = adminFirestore.collection('appointments');
      
      // Apply filters
      if (filters.status) {
        query = query.where('status', '==', filters.status);
      }
      
      if (filters.teacherId) {
        query = query.where('teacherId', '==', filters.teacherId);
      }
      
      if (filters.studentId) {
        query = query.where('studentId', '==', filters.studentId);
      }

      const snapshot = await query
        .orderBy('createdAt', 'desc')
        .limit(limit)
        .offset(offset)
        .get();

      const appointments = [];
      for (const doc of snapshot.docs) {
        const appointmentData = doc.data();
        
        // Get student and teacher details
        const [studentDoc, teacherDoc, teacherProfileDoc] = await Promise.all([
          adminFirestore.collection('users').doc(appointmentData.studentId).get(),
          adminFirestore.collection('users').doc(appointmentData.teacherId).get(),
          adminFirestore.collection('teachers').doc(appointmentData.teacherId).get()
        ]);

        const studentData = studentDoc.exists ? studentDoc.data() : {};
        const teacherUserData = teacherDoc.exists ? teacherDoc.data() : {};
        const teacherProfileData = teacherProfileDoc.exists ? teacherProfileDoc.data() : {};

        appointments.push({
          ...new Appointment({ id: doc.id, ...appointmentData }),
          student: {
            firstName: studentData.firstName,
            lastName: studentData.lastName,
            email: studentData.email
          },
          teacher: {
            firstName: teacherUserData.firstName,
            lastName: teacherUserData.lastName,
            email: teacherUserData.email,
            department: teacherProfileData.department,
            subject: teacherProfileData.subject
          }
        });
      }

      return appointments;
    } catch (error) {
      logger.error('Error getting all appointments', { error: error.message, limit, offset, filters });
      throw error;
    }
  }

  // Approve appointment
  static async approve(id, notes = '') {
    try {
      const appointment = await Appointment.update(id, {
        status: 'approved',
        notes: notes
      });

      logger.appointmentEvent('Appointment approved', id, appointment.studentId, appointment.teacherId, {
        notes
      });

      return appointment;
    } catch (error) {
      logger.error('Error approving appointment', { error: error.message, id, notes });
      throw error;
    }
  }

  // Reject appointment
  static async reject(id, notes = '') {
    try {
      const appointment = await Appointment.update(id, {
        status: 'rejected',
        notes: notes
      });

      logger.appointmentEvent('Appointment rejected', id, appointment.studentId, appointment.teacherId, {
        notes
      });

      return appointment;
    } catch (error) {
      logger.error('Error rejecting appointment', { error: error.message, id, notes });
      throw error;
    }
  }

  // Cancel appointment
  static async cancel(id, notes = '') {
    try {
      const appointment = await Appointment.update(id, {
        status: 'cancelled',
        notes: notes
      });

      logger.appointmentEvent('Appointment cancelled', id, appointment.studentId, appointment.teacherId, {
        notes
      });

      return appointment;
    } catch (error) {
      logger.error('Error cancelling appointment', { error: error.message, id, notes });
      throw error;
    }
  }

  // Complete appointment
  static async complete(id, notes = '') {
    try {
      const appointment = await Appointment.update(id, {
        status: 'completed',
        notes: notes
      });

      logger.appointmentEvent('Appointment completed', id, appointment.studentId, appointment.teacherId, {
        notes
      });

      return appointment;
    } catch (error) {
      logger.error('Error completing appointment', { error: error.message, id, notes });
      throw error;
    }
  }

  // Add rating and feedback
  static async addFeedback(id, rating, feedback) {
    try {
      const appointment = await Appointment.update(id, {
        rating: rating,
        feedback: feedback
      });

      // Update teacher's overall rating
      const Teacher = require('./Teacher');
      await Teacher.updateRating(appointment.teacherId, rating);

      logger.appointmentEvent('Appointment feedback added', id, appointment.studentId, appointment.teacherId, {
        rating,
        feedback
      });

      return appointment;
    } catch (error) {
      logger.error('Error adding appointment feedback', { error: error.message, id, rating, feedback });
      throw error;
    }
  }

  // Check appointment conflicts
  static async checkConflicts(teacherId, date, time, duration = 30, excludeId = null) {
    try {
      const { adminFirestore } = getFirebaseInstances();
      
      // Get all approved appointments for the teacher on the same date
      let query = adminFirestore.collection('appointments')
        .where('teacherId', '==', teacherId)
        .where('date', '==', date)
        .where('status', '==', 'approved');

      const snapshot = await query.get();
      
      const appointmentTime = new Date(`${date}T${time}`);
      const appointmentEndTime = new Date(appointmentTime.getTime() + duration * 60000);

      const conflicts = [];
      snapshot.forEach(doc => {
        const data = doc.data();
        
        // Skip the appointment being updated
        if (excludeId && doc.id === excludeId) {
          return;
        }

        const existingTime = new Date(`${data.date}T${data.time}`);
        const existingEndTime = new Date(existingTime.getTime() + (data.duration || 30) * 60000);

        // Check for time overlap
        if (
          (appointmentTime >= existingTime && appointmentTime < existingEndTime) ||
          (appointmentEndTime > existingTime && appointmentEndTime <= existingEndTime) ||
          (appointmentTime <= existingTime && appointmentEndTime >= existingEndTime)
        ) {
          conflicts.push({
            id: doc.id,
            time: data.time,
            duration: data.duration,
            studentId: data.studentId
          });
        }
      });

      return conflicts;
    } catch (error) {
      logger.error('Error checking appointment conflicts', { error: error.message, teacherId, date, time, duration });
      throw error;
    }
  }

  // Get appointment statistics
  static async getStats(teacherId = null, studentId = null) {
    try {
      const { adminFirestore } = getFirebaseInstances();
      let query = adminFirestore.collection('appointments');
      
      if (teacherId) {
        query = query.where('teacherId', '==', teacherId);
      }
      
      if (studentId) {
        query = query.where('studentId', '==', studentId);
      }

      const snapshot = await query.get();
      
      const stats = {
        total: 0,
        pending: 0,
        approved: 0,
        rejected: 0,
        completed: 0,
        cancelled: 0
      };

      snapshot.forEach(doc => {
        const data = doc.data();
        stats.total++;
        stats[data.status]++;
      });

      return stats;
    } catch (error) {
      logger.error('Error getting appointment stats', { error: error.message, teacherId, studentId });
      throw error;
    }
  }

  // Delete appointment
  static async delete(id) {
    try {
      const { adminFirestore } = getFirebaseInstances();
      const appointment = await Appointment.getById(id);
      
      if (!appointment) {
        throw new Error('Appointment not found');
      }

      await adminFirestore.collection('appointments').doc(id).delete();

      logger.appointmentEvent('Appointment deleted', id, appointment.studentId, appointment.teacherId);

      return true;
    } catch (error) {
      logger.error('Error deleting appointment', { error: error.message, id });
      throw error;
    }
  }
}

module.exports = Appointment;
