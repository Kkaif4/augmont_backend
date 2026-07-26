import request from 'supertest';
import app from '../src/server.js';
import prisma from '../src/config/db.js';
import bcrypt from 'bcryptjs';

describe('Users Module Integration Tests', () => {
  let authToken;
  let createdUserId;
  const adminUser = {
    email: 'userstest_admin@example.com',
    password: 'AdminPassword123!',
  };

  beforeAll(async () => {
    // Create admin user for authentication token
    const hashedPassword = await bcrypt.hash(adminUser.password, 10);
    await prisma.user.upsert({
      where: { email: adminUser.email },
      update: { password: hashedPassword },
      create: {
        name: 'User Module Admin Test',
        email: adminUser.email,
        password: hashedPassword,
      },
    });

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send(adminUser);
    
    authToken = loginRes.body.data.token;
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: {
        email: {
          in: [adminUser.email, 'newuser@example.com', 'updateduser@example.com'],
        },
      },
    });
  });

  describe('POST /api/users', () => {
    it('should create a new user when request payload is valid', async () => {
      const response = await request(app)
        .post('/api/users')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'New Test User',
          email: 'newuser@example.com',
          password: 'Password123!',
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data).toHaveProperty('email', 'newuser@example.com');
      expect(response.body.data).not.toHaveProperty('password');

      createdUserId = response.body.data.id;
    });

    it('should reject creating user with duplicate email', async () => {
      const response = await request(app)
        .post('/api/users')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Duplicate User',
          email: 'newuser@example.com',
          password: 'Password123!',
        });

      expect(response.status).toBe(409);
      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('GET /api/users', () => {
    it('should retrieve a list of all users', async () => {
      const response = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
    });
  });

  describe('GET /api/users/:id', () => {
    it('should retrieve user details by ID', async () => {
      const response = await request(app)
        .get(`/api/users/${createdUserId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('id', createdUserId);
    });

    it('should return 404 for non-existent user ID', async () => {
      const response = await request(app)
        .get('/api/users/00000000-0000-0000-0000-000000000000')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('PUT /api/users/:id', () => {
    it('should update existing user information', async () => {
      const response = await request(app)
        .put(`/api/users/${createdUserId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Updated User Name',
          email: 'updateduser@example.com',
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('name', 'Updated User Name');
      expect(response.body.data).toHaveProperty('email', 'updateduser@example.com');
    });
  });

  describe('DELETE /api/users/:id', () => {
    it('should successfully delete user', async () => {
      const response = await request(app)
        .delete(`/api/users/${createdUserId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
    });
  });
});
