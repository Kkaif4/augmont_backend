import request from 'supertest';
import app from '../src/server.js';
import prisma from '../src/config/db.js';
import bcrypt from 'bcryptjs';

describe('Bulk Upload Module Integration Tests', () => {
  let authToken;
  let uploadCategoryId;

  const adminUser = {
    email: 'uploadtest_admin@example.com',
    password: 'AdminPassword123!',
  };

  beforeAll(async () => {
    // 1. Create test admin
    const hashedPassword = await bcrypt.hash(adminUser.password, 10);
    await prisma.user.upsert({
      where: { email: adminUser.email },
      update: { password: hashedPassword },
      create: {
        name: 'Upload Test Admin',
        email: adminUser.email,
        password: hashedPassword,
      },
    });

    // 2. Login
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send(adminUser);
    authToken = loginRes.body.data.token;

    // 3. Create test category
    const cat = await prisma.category.create({
      data: { name: 'Upload Test Category' },
    });
    uploadCategoryId = cat.id;
  });

  afterAll(async () => {
    await prisma.product.deleteMany({
      where: { categoryId: uploadCategoryId },
    });
    await prisma.category.deleteMany({
      where: { id: uploadCategoryId },
    });
    await prisma.user.deleteMany({
      where: { email: adminUser.email },
    });
  });

  describe('POST /api/uploads/products/csv', () => {
    it('should process CSV bulk upload and return summary', async () => {
      const csvContent = `name,price,categoryId
Bulk Keyboard,49.99,${uploadCategoryId}
Bulk Monitor,199.99,${uploadCategoryId}`;

      const response = await request(app)
        .post('/api/uploads/products/csv')
        .set('Authorization', `Bearer ${authToken}`)
        .attach('file', Buffer.from(csvContent), 'products.csv');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('total', 2);
      expect(response.body.data).toHaveProperty('inserted', 2);
      expect(response.body.data).toHaveProperty('failed', 0);
    });

    it('should return error if file is missing in request', async () => {
      const response = await request(app)
        .post('/api/uploads/products/csv')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('success', false);
    });
  });
});
