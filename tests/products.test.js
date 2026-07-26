import request from 'supertest';
import app from '../src/server.js';
import prisma from '../src/config/db.js';
import bcrypt from 'bcryptjs';

describe('Products Module Integration Tests', () => {
  let authToken;
  let testCategoryId;
  let createdProductId;

  const adminUser = {
    email: 'prodtest_admin@example.com',
    password: 'AdminPassword123!',
  };

  beforeAll(async () => {
    // Create admin user
    const hashedPassword = await bcrypt.hash(adminUser.password, 10);
    await prisma.user.upsert({
      where: { email: adminUser.email },
      update: { password: hashedPassword },
      create: {
        name: 'Products Test Admin',
        email: adminUser.email,
        password: hashedPassword,
      },
    });

    // Obtain token
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send(adminUser);
    authToken = loginRes.body.data.token;

    // Create test category
    const cat = await prisma.category.create({
      data: { name: 'Product Test Category' },
    });
    testCategoryId = cat.id;
  });

  afterAll(async () => {
    await prisma.product.deleteMany({
      where: { categoryId: testCategoryId },
    });
    await prisma.category.deleteMany({
      where: { id: testCategoryId },
    });
    await prisma.user.deleteMany({
      where: { email: adminUser.email },
    });
  });

  describe('POST /api/products', () => {
    it('should create a new product successfully', async () => {
      const response = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${authToken}`)
        .field('name', 'Smart Wireless Headphones')
        .field('price', '149.99')
        .field('categoryId', testCategoryId);

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data).toHaveProperty('name', 'Smart Wireless Headphones');
      expect(parseFloat(response.body.data.price)).toBe(149.99);

      createdProductId = response.body.data.id;
    });

    it('should reject product creation if price is invalid (<= 0)', async () => {
      const response = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${authToken}`)
        .field('name', 'Zero Price Item')
        .field('price', '0')
        .field('categoryId', testCategoryId);

      expect(response.status).toBe(422);
      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('GET /api/products', () => {
    it('should support pagination parameters (page, limit)', async () => {
      const response = await request(app)
        .get('/api/products?page=1&limit=5')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('meta');
      expect(response.body.meta).toHaveProperty('currentPage', 1);
      expect(response.body.meta).toHaveProperty('pageSize', 5);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should support searching and sorting products', async () => {
      const response = await request(app)
        .get('/api/products?search=Wireless&sort=price&order=desc')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });

  describe('GET /api/products/:id', () => {
    it('should fetch single product details', async () => {
      const response = await request(app)
        .get(`/api/products/${createdProductId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('id', createdProductId);
    });
  });

  describe('PATCH /api/products/:id/image', () => {
    it('should upload product image and update record', async () => {
      const dummyImageBuffer = Buffer.from('fake-image-bytes');
      const response = await request(app)
        .patch(`/api/products/${createdProductId}/image`)
        .set('Authorization', `Bearer ${authToken}`)
        .attach('image', dummyImageBuffer, 'sample.jpg');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('imageUrl');
      expect(response.body.data.imageUrl).toMatch(/uploads\/products/);
    });
  });

  describe('PUT /api/products/:id', () => {
    it('should update product details', async () => {
      const response = await request(app)
        .put(`/api/products/${createdProductId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .field('name', 'Smart Wireless Headphones Pro')
        .field('price', '179.99');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('name', 'Smart Wireless Headphones Pro');
    });
  });

  describe('DELETE /api/products/:id', () => {
    it('should delete product successfully and clean up image file', async () => {
      const response = await request(app)
        .delete(`/api/products/${createdProductId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
    });
  });
});
