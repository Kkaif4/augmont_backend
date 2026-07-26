import { jest } from '@jest/globals';
import request from 'supertest';
import app from '../src/server.js';
import prisma from '../src/config/db.js';
import bcrypt from 'bcryptjs';

describe('Auth Module Integration Tests', () => {
  const testUser = {
    name: 'Test Auth User',
    email: 'authtest@example.com',
    password: 'Password123!',
  };

  beforeAll(async () => {
    // Ensure test user exists in database
    const hashedPassword = await bcrypt.hash(testUser.password, 10);
    await prisma.user.upsert({
      where: { email: testUser.email },
      update: { password: hashedPassword },
      create: {
        name: testUser.name,
        email: testUser.email,
        password: hashedPassword,
      },
    });
  });

  afterAll(async () => {
    // Cleanup created test user
    await prisma.user.deleteMany({
      where: { email: testUser.email },
    });
  });

  describe('POST /api/auth/login', () => {
    it('should successfully authenticate user with valid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password,
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('message', 'Login successful');
      expect(response.body.data).toHaveProperty('token');
      expect(response.body.data.user).toHaveProperty('email', testUser.email);
    });

    it('should fail authentication when password is invalid', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: 'WrongPassword!',
        });

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('success', false);
      expect(response.body.message).toMatch(/Invalid email or password/i);
    });

    it('should fail authentication when email does not exist', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'nonexistentuser@example.com',
          password: testUser.password,
        });

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('success', false);
      expect(response.body.message).toMatch(/Invalid email or password/i);
    });

    it('should return 422 validation error if required fields are missing', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'invalid-email-format',
        });

      expect(response.status).toBe(422);
      expect(response.body).toHaveProperty('success', false);
      expect(response.body).toHaveProperty('errors');
    });
  });
});
