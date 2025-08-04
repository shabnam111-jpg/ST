const request = require('supertest');
const app = require('../server');

describe('Teacher Routes', () => {
  let teacherToken;
  let teacherId;
  let studentId;
  let appointmentId;

  beforeAll(async () => {
    // Create and approve teacher
    const teacherResponse = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'teacher.routes@example.com',
        password: 'TeacherPass123',
        firstName: 'Teacher',
        lastName: 'Routes',
        role: 'teacher',
        department: 'Computer Science',
        subject: 'Programming'
      });

    teacherId = teacherResponse.body.user.uid;

    // Create admin to approve teacher
    const adminResponse = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'admin.teacher@example.com',
        password: 'AdminPass123',
        firstName: 'Admin',
        lastName: 'Teacher',
        role: 'admin'
      });

    const adminLogin = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'admin.teacher@example.com',
        password: 'AdminPass123'
      });

    // Approve teacher
    await request(app)
      .put(`/api/admin/teachers/${teacherId}/approve`)
      .set('Authorization', `Bearer ${adminLogin.body.token}`);

    // Login teacher
    const teacherLogin = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'teacher.routes@example.com',
        password: 'TeacherPass123'
      });

    teacherToken = teacherLogin.body.token;

    // Create student for appointments
    const studentResponse = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'student.teacher@example.com',
        password: 'StudentPass123',
        firstName: 'Student',
        lastName: 'Teacher',
        role: 'student'
      });

    studentId = studentResponse.body.user.uid;
  });

  describe('GET /api/teacher/profile', () => {
    it('should get teacher profile', async () => {
      const response = await request(app)
        .get('/api/teacher/profile')
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.user.role).toBe('teacher');
      expect(response.body.user.email).toBe('teacher.routes@example.com');
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .get('/api/teacher/profile')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/teacher/profile', () => {
    it('should update teacher profile', async () => {
      const updateData = {
        firstName: 'Updated',
        lastName: 'Teacher',
        department: 'Updated Department',
        subject: 'Updated Subject',
        bio: 'Updated bio'
      };

      const response = await request(app)
        .put('/api/teacher/profile')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.user.firstName).toBe('Updated');
      expect(response.body.user.department).toBe('Updated Department');
    });
  });

  describe('POST /api/teacher/availability', () => {
    it('should add availability slot', async () => {
      const availabilityData = {
        date: '2024-12-30',
        startTime: '09:00',
        endTime: '10:00'
      };

      const response = await request(app)
        .post('/api/teacher/availability')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send(availabilityData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.availability).toBeDefined();
    });

    it('should fail with invalid time format', async () => {
      const availabilityData = {
        date: '2024-12-30',
        startTime: '25:00', // Invalid time
        endTime: '10:00'
      };

      const response = await request(app)
        .post('/api/teacher/availability')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send(availabilityData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/teacher/availability', () => {
    it('should get teacher availability', async () => {
      const response = await request(app)
        .get('/api/teacher/availability')
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.availability)).toBe(true);
    });
  });

  describe('GET /api/teacher/appointments', () => {
    beforeEach(async () => {
      // Create an appointment for testing
      const studentLogin = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'student.teacher@example.com',
          password: 'StudentPass123'
        });

      const appointmentData = {
        teacherId: teacherId,
        date: '2024-12-31',
        startTime: '10:00',
        endTime: '11:00',
        subject: 'Test Appointment',
        message: 'Test message'
      };

      const appointmentResponse = await request(app)
        .post('/api/student/appointments')
        .set('Authorization', `Bearer ${studentLogin.body.token}`)
        .send(appointmentData);

      if (appointmentResponse.body.success) {
        appointmentId = appointmentResponse.body.appointment.id;
      }
    });

    it('should get teacher appointments', async () => {
      const response = await request(app)
        .get('/api/teacher/appointments')
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.appointments)).toBe(true);
    });
  });

  describe('PUT /api/teacher/appointments/:appointmentId/approve', () => {
    it('should approve an appointment', async () => {
      if (appointmentId) {
        const response = await request(app)
          .put(`/api/teacher/appointments/${appointmentId}/approve`)
          .set('Authorization', `Bearer ${teacherToken}`)
          .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.message).toContain('approved');
      }
    });
  });

  describe('PUT /api/teacher/appointments/:appointmentId/cancel', () => {
    it('should cancel an appointment', async () => {
      if (appointmentId) {
        const cancelData = {
          reason: 'Test cancellation'
        };

        const response = await request(app)
          .put(`/api/teacher/appointments/${appointmentId}/cancel`)
          .set('Authorization', `Bearer ${teacherToken}`)
          .send(cancelData)
          .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.message).toContain('cancelled');
      }
    });
  });
});
