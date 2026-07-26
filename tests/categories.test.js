import request from 'supertest';
import app from '../src/server.js';
import prisma from '../src/config/db.js';
import bcrypt from 'bcryptjs';

describe('Categories Module Integration Tests', () => {
  let authToken;
  let createdCategoryId;
  const adminUser = {
    email: 'cattest_admin@example.com',
    password: 'AdminPassword123!',
  };

  beforeAll(async () => {
    const hashedPassword = await bcrypt.hash(adminUser.password, 10);
    await prisma.user.upsert({
      where: { email: adminUser.email },
      update: { password: hashedPassword },
      create: {
        name: 'Category Module Admin Test',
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
    await prisma.category.deleteMany({
      where: {
        name: {
          in: ['Jest Test Category', 'Updated Category Name', 'Protected Category'],
        },
      },
    });
    await prisma.user.deleteMany({
      where: { email: adminUser.email },
    });
  });

  describe('POST /api/categories', () => {
    it('should create a new category when payload is valid', async () => {
      const response = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Jest Test Category',
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data).toHaveProperty('name', 'Jest Test Category');

      createdCategoryId = response.body.data.id;
    });

    it('should reject creating a category with duplicate name', async () => {
      const response = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Jest Test Category',
        });

      expect(response.status).toBe(409);
      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('GET /api/categories', () => {
    it('should list categories and support search query parameter', async () => {
      const response = await request(app)
        .get('/api/categories?search=Jest')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.some(c => c.name.includes('Jest'))).toBe(true);
    });
  });

  describe('GET /api/categories/:id', () => {
    it('should fetch single category details', async () => {
      const response = await request(app)
        .get(`/api/categories/${createdCategoryId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('id', createdCategoryId);
    });
  });

  describe('PUT /api/categories/:id', () => {
    it('should update category name', async () => {
      const response = await request(app)
        .put(`/api/categories/${createdCategoryId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Updated Category Name',
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('name', 'Updated Category Name');
    });
  });

  describe('DELETE /api/categories/:id (Business rule)', () => {
    it('should prevent category deletion when products are attached to it', async () => {
      // 1. Create category
      const catRes = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'Protected Category' });
      const protectedCatId = catRes.body.data.id;

      // 2. Create product assigned to this category
      const prodRes = await prisma.product.create({
        data: {
          name: 'Category Guard Product',
          price: 49.99,
          categoryId: protectedCatId,
        },
      });

      // 3. Attempt to delete category -> should fail with 409
      const delRes = await request(app)
        .delete(`/api/categories/${protectedCatId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(delRes.status).toBe(409);
      expect(delRes.body).toHaveProperty('success', false);
      expect(delRes.body.message).toMatch(/cannot delete category/i);

      // Cleanup product & category
      await prisma.product.delete({ where: { id: prodRes.id } });
      await prisma.category.delete({ where: { id: protectedCatId } });
    });

    it('should delete category when no products are assigned', async () => {
      const response = await request(app)
        .delete(`/api/categories/${createdCategoryId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
    });
  });
});
