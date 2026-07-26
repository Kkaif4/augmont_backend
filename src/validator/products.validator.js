import { body, validationResult } from 'express-validator';
import { sendError } from '../utils/response.js';

export const createRules = [
  body('name').trim().notEmpty().withMessage('Product name is required'),
  body('price').isFloat({ gt: 0 }).withMessage('Price must be a number greater than 0'),
  body('categoryId').isUUID().withMessage('Valid category ID (UUID) is required'),
];

export const updateRules = [
  body('name').optional().trim().notEmpty().withMessage('Product name cannot be empty'),
  body('price').optional().isFloat({ gt: 0 }).withMessage('Price must be greater than 0'),
  body('categoryId').optional().isUUID().withMessage('Valid category ID (UUID) is required'),
];

export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(res, 'Validation failed', 422, errors.array().map((e) => ({ field: e.path, message: e.msg })));
  }
  next();
};
