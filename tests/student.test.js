const request = require('supertest');
const app = require('../server');

describe('Student Routes', () => {
  let studentToken;
  let studentId;
  let teacherId;
  let appointmentId;

  beforeAll(async () => {
    // Create and login student
    const studentResponse = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'student.routes@example.com',
        password: 'StudentPass123',
        firstName: 'Student',
        lastName: 'Routes',
        role: 'student'
      });

    studentId = studentResponse.body.user.uid;

    const studentLogin = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'student.routes@example.com',
        password: 'StudentPass123'
      });

    studentToken = studentLogin.body.token;

    // Create and approve teacher
    const teacherResponse = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'teacher.student@example.com',
        password: 'TeacherPass123',
        firstName: 'Teacher',
        lastName: 'Student',
        role: 'teacher',
        department: 'Mathematics',
        subject: 'Algebra'
      });

    teacherId = teacherResponse.body.user.uid;

    // Create admin and approve teacher
    const adminResponse = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'admin.student@example.com',
        password: 'AdminPass123',
        firstName: 'Admin',
        lastName: 'Student',
        role: 'admin'
      });

    const adminLogin = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'admin.student@example.com',
        password: 'AdminPass123'
      });

    await request(app)
      .put(`/api/admin/teachers/${teacherId}/approve`)
      .set('Authorization', `Bearer ${adminLogin.body.token}`);
  });

  describe('GET /api/student/profile', () => {
    it('should get student profile', async () => {
      const response = await request(app)
        .get('/api/student/profile')
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.user.role).toBe('student');
      expect(response.body.user.email).toBe('student.routes@example.com');
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .get('/api/student/profile')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/student/profile', () => {
    it('should update student profile', async () => {
      const updateData = {
        firstName: 'Updated',
        lastName: 'Student',
        phone: '+1234567890',
        year: 'Senior'
      };

      const response = await request(app)
        .put('/api/student/profile')
        .set('Authorization', `Bearer ${studentToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.user.firstName).toBe('Updated');
      expect(response.body.user.phone).toBe('+1234567890');
    });
  });

  describe('GET /api/student/teachers', () => {
    it('should get all approved teachers', async () => {
      const response = await request(app)
        .get('/api/student/teachers')
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.teachers)).toBe(true);
    });

    it('should search teachers by department', async () => {
      const response = await request(app)
        .get('/api/student/teachers?department=Mathematics')
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.teachers)).toBe(true);
    });

    it('should search teachers by subject', async () => {
      const response = await request(app)
        .get('/api/student/teachers?subject=Algebra')
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.teachers)).toBe(true);
    });
  });

  describe('GET /api/student/teachers/:teacherId', () => {
    it('should get teacher details', async () => {
      const response = await request(app)
        .get(`/api/student/teachers/${teacherId}`)
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.teacher.uid).toBe(teacherId);
    });

    it('should fail with invalid teacher ID', async () => {
      const response = await request(app)
        .get('/api/student/teachers/invalid-id')
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/student/appointments', () => {
    it('should book an appointment successfully', async () => {
      const appointmentData = {
        teacherId: teacherId,
        date: '2024-12-31',
        startTime: '14:00',
        endTime: '15:00',
        subject: 'Mathematics Help',
        message: 'Need help with algebra problems'
      };

      const response = await request(app)
        .post('/api/student/appointments')
        .set('Authorization', `Bearer ${studentToken}`)
        .send(appointmentData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.appointment).toBeDefined();
      appointmentId = response.body.appointment.id;
    });

    it('should fail with invalid date format', async () => {
      const appointmentData = {
        teacherId: teacherId,
        date: 'invalid-date',
        startTime: '14:00',
        endTime: '15:00',
        subject: 'Test',
        message: 'Test message'
      };

      const response = await request(app)
        .post('/api/student/appointments')
        .set('Authorization', `Bearer ${studentToken}`)
        .send(appointmentData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should fail with invalid time format', async () => {
      const appointmentData = {
        teacherId: teacherId,
        date: '2024-12-31',
        startTime: '25:00', // Invalid time
        endTime: '15:00',
        subject: 'Test',
        message: 'Test message'
      };

      const response = await request(app)
        .post('/api/student/appointments')
        .set('Authorization', `Bearer ${studentToken}`)
        .send(appointmentData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/student/appointments', () => {
    it('should get student appointments', async () => {
      const response = await request(app)
        .get('/api/student/appointments')
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.appointments)).toBe(true);
    });
  });

  describe('PUT /api/student/appointments/:appointmentId/cancel', () => {
    it('should cancel an appointment', async () => {
      if (appointmentId) {
        const cancelData = {
          reason: 'Student cancelled for testing'
        };

        const response = await request(app)
          .put(`/api/student/appointments/${appointmentId}/cancel`)
          .set('Authorization', `Bearer ${studentToken}`)
          .send(cancelData)
          .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.message).toContain('cancelled');
      }
    });
  });

  describe('POST /api/student/messages', () => {
    it('should send a message to teacher', async () => {
      const messageData = {
        teacherId: teacherId,
        subject: 'Test Message',
        content: 'This is a test message from student to teacher'
      };

      const response = await request(app)
        .post('/api/student/messages')
        .set('Authorization', `Bearer ${studentToken}`)
        .send(messageData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBeDefined();
    });

    it('should fail with empty content', async () => {
      const messageData = {
        teacherId: teacherId,
        subject: 'Test Message',
        content: '' // Empty content
      };

      const response = await request(app)
        .post('/api/student/messages')
        .set('Authorization', `Bearer ${studentToken}`)
        .send(messageData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/student/messages', () => {
    it('should get student messages', async () => {
      const response = await request(app)
        .get('/api/student/messages')
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.messages)).toBe(true);
    });
  });
});
