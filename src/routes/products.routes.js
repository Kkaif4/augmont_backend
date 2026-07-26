import { Router } from 'express';
import * as productsController from '../controllers/products.controller.js';
import { createRules, updateRules, validate } from '../validator/products.validator.js';
import authMiddleware from '../middleware/auth.middleware.js';
import { uploadProductImage } from '../middleware/upload.middleware.js';

const router = Router();

router.use(authMiddleware);

const handleUpload = (req, res, next) => {
  uploadProductImage(req, res, (err) => {
    if (err) {
      err.statusCode = 400;
      return next(err);
    }
    next();
  });
};

router.get('/', productsController.getAllProducts);
router.get('/:id', productsController.getProductById);
router.post('/', handleUpload, createRules, validate, productsController.createProduct);
router.put('/:id', handleUpload, updateRules, validate, productsController.updateProduct);
router.patch('/:id/image', handleUpload, productsController.uploadProductImage);
router.delete('/:id', productsController.deleteProduct);

export default router;
