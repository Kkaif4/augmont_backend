import { Router } from 'express';
import * as categoriesController from '../controllers/categories.controller.js';
import { categoryRules, validate } from '../validator/categories.validator.js';
import authMiddleware from '../middleware/auth.middleware.js';

const router = Router();

router.use(authMiddleware);
router.get('/', categoriesController.getAllCategories);
router.get('/:id', categoriesController.getCategoryById);
router.post('/', categoryRules, validate, categoriesController.createCategory);
router.put('/:id', categoryRules, validate, categoriesController.updateCategory);
router.delete('/:id', categoriesController.deleteCategory);

export default router;
