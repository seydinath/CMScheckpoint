/**
 * Authentication Tests
 */

const request = require('supertest');
const app = require('../server');
const User = require('../src/models/User');

describe('Authentication Endpoints', () => {
  const testUser = {
    email: 'test@example.com',
    username: 'testuser',
    password: 'TestPassword123!',
    firstName: 'Test',
    lastName: 'User'
  };

  describe('POST /auth/register', () => {
    it('should register a new user', async () => {
      jest.spyOn(User, 'create').mockResolvedValueOnce({
        id: 1,
        ...testUser,
        password_hash: 'hashed'
      });

      const res = await request(app)
        .post('/api/v1/auth/register')
        .send(testUser)
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.user).toBeDefined();
      expect(res.body.data.accessToken).toBeDefined();
      expect(res.body.data.refreshToken).toBeDefined();
    });

    it('should fail with invalid email', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          ...testUser,
          email: 'invalid-email'
        })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should fail with short password', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          ...testUser,
          password: 'short'
        })
        .expect(400);

      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /auth/login', () => {
    it('should login with valid credentials', async () => {
      jest.spyOn(User, 'findByEmail').mockResolvedValueOnce({
        id: 1,
        email: testUser.email,
        password_hash: '$2a$10$...',
        username: testUser.username,
        role: 'subscriber'
      });

      jest.spyOn(User, 'verifyPassword').mockResolvedValueOnce(true);
      jest.spyOn(User, 'updateLastLogin').mockResolvedValueOnce(true);

      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password
        })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.accessToken).toBeDefined();
    });

    it('should fail with invalid credentials', async () => {
      jest.spyOn(User, 'findByEmail').mockResolvedValueOnce(null);

      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'password'
        })
        .expect(401);

      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /auth/me', () => {
    it('should get current user profile', async () => {
      const token = 'valid-token';
      jest.spyOn(User, 'findById').mockResolvedValueOnce({
        id: 1,
        email: testUser.email,
        username: testUser.username,
        role: 'subscriber'
      });

      const res = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe(1);
    });

    it('should fail without token', async () => {
      const res = await request(app)
        .get('/api/v1/auth/me')
        .expect(401);

      expect(res.body.success).toBe(false);
    });
  });
});
