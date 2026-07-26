import request from 'supertest';
import app from '../src/server.js';
import prisma from '../src/config/db.js';
import bcrypt from 'bcryptjs';

describe('Reports Module Integration Tests', () => {
  let authToken;
  let reportCategoryId;

  const adminUser = {
    email: 'reporttest_admin@example.com',
    password: 'AdminPassword123!',
  };

  beforeAll(async () => {
    // 1. Create admin user
    const hashedPassword = await bcrypt.hash(adminUser.password, 10);
    await prisma.user.upsert({
      where: { email: adminUser.email },
      update: { password: hashedPassword },
      create: {
        name: 'Reports Test Admin',
        email: adminUser.email,
        password: hashedPassword,
      },
    });

    // 2. Obtain token
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send(adminUser);
    authToken = loginRes.body.data.token;

    // 3. Create test category and product
    const cat = await prisma.category.create({
      data: { name: 'Report Test Category' },
    });
    reportCategoryId = cat.id;

    await prisma.product.create({
      data: {
        name: 'Report Sample Product',
        price: 99.99,
        categoryId: reportCategoryId,
      },
    });
  });

  afterAll(async () => {
    await prisma.product.deleteMany({
      where: { categoryId: reportCategoryId },
    });
    await prisma.category.deleteMany({
      where: { id: reportCategoryId },
    });
    await prisma.user.deleteMany({
      where: { email: adminUser.email },
    });
  });

  describe('GET /api/reports/products/csv', () => {
    it('should stream CSV file download', async () => {
      const response = await request(app)
        .get('/api/reports/products/csv')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.headers['content-type']).toMatch(/text\/csv/);
      expect(response.headers['content-disposition']).toMatch(/attachment; filename="products.csv"/);
      expect(response.text).toContain('name');
      expect(response.text).toContain('price');
      expect(response.text).toContain('Report Sample Product');
    });
  });

  describe('GET /api/reports/products/xlsx', () => {
    it('should stream XLSX file download', async () => {
      const response = await request(app)
        .get('/api/reports/products/xlsx')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.headers['content-type']).toMatch(/application\/vnd.openxmlformats-officedocument.spreadsheetml.sheet/);
      expect(response.headers['content-disposition']).toMatch(/attachment; filename="products.xlsx"/);
    });
  });
});
