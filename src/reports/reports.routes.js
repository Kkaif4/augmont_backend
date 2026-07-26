import { Router } from 'express';
import { downloadProductsCsv, downloadProductsXlsx } from './reports.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';

const router = Router();

router.use(authMiddleware);

// GET /api/reports/products/csv
router.get('/products/csv', downloadProductsCsv);

// GET /api/reports/products/xlsx
router.get('/products/xlsx', downloadProductsXlsx);

export default router;
