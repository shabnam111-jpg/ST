const request = require('supertest');
const app = require('../server');

describe('Admin Routes', () => {
  let adminToken;
  let teacherId;
  let studentId;

  beforeAll(async () => {
    // Create admin user
    const adminResponse = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'admin@example.com',
        password: 'AdminPass123',
        firstName: 'Admin',
        lastName: 'User',
        role: 'admin'
      });

    const adminLogin = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'admin@example.com',
        password: 'AdminPass123'
      });

    adminToken = adminLogin.body.token;

    // Create test teacher
    const teacherResponse = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'test.teacher@example.com',
        password: 'TeacherPass123',
        firstName: 'Test',
        lastName: 'Teacher',
        role: 'teacher',
        department: 'Mathematics',
        subject: 'Calculus'
      });

    teacherId = teacherResponse.body.user.uid;

    // Create test student
    const studentResponse = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'test.student@example.com',
        password: 'StudentPass123',
        firstName: 'Test',
        lastName: 'Student',
        role: 'student'
      });

    studentId = studentResponse.body.user.uid;
  });

  describe('GET /api/admin/teachers', () => {
    it('should get all teachers', async () => {
      const response = await request(app)
        .get('/api/admin/teachers')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.teachers)).toBe(true);
    });

    it('should fail without admin token', async () => {
      const response = await request(app)
        .get('/api/admin/teachers')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/admin/teachers/:teacherId/approve', () => {
    it('should approve a teacher', async () => {
      const response = await request(app)
        .put(`/api/admin/teachers/${teacherId}/approve`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('approved');
    });

    it('should fail with invalid teacher ID', async () => {
      const response = await request(app)
        .put('/api/admin/teachers/invalid-id/approve')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/admin/teachers/:teacherId', () => {
    it('should delete a teacher', async () => {
      // First create a teacher to delete
      const newTeacher = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'delete.teacher@example.com',
          password: 'TeacherPass123',
          firstName: 'Delete',
          lastName: 'Teacher',
          role: 'teacher',
          department: 'Physics',
          subject: 'Quantum Physics'
        });

      const deleteResponse = await request(app)
        .delete(`/api/admin/teachers/${newTeacher.body.user.uid}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(deleteResponse.body.success).toBe(true);
      expect(deleteResponse.body.message).toContain('deleted');
    });
  });

  describe('GET /api/admin/students', () => {
    it('should get all students', async () => {
      const response = await request(app)
        .get('/api/admin/students')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.students)).toBe(true);
    });
  });

  describe('PUT /api/admin/students/:studentId/approve', () => {
    it('should approve a student', async () => {
      const response = await request(app)
        .put(`/api/admin/students/${studentId}/approve`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('approved');
    });
  });

  describe('DELETE /api/admin/students/:studentId', () => {
    it('should delete a student', async () => {
      // First create a student to delete
      const newStudent = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'delete.student@example.com',
          password: 'StudentPass123',
          firstName: 'Delete',
          lastName: 'Student',
          role: 'student'
        });

      const deleteResponse = await request(app)
        .delete(`/api/admin/students/${newStudent.body.user.uid}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(deleteResponse.body.success).toBe(true);
      expect(deleteResponse.body.message).toContain('deleted');
    });
  });

  describe('GET /api/admin/appointments', () => {
    it('should get all appointments', async () => {
      const response = await request(app)
        .get('/api/admin/appointments')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.appointments)).toBe(true);
    });
  });
});
