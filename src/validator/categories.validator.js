import { body, validationResult } from 'express-validator';
import { sendError } from '../utils/response.js';

export const categoryRules = [
  body('name').trim().notEmpty().withMessage('Category name is required'),
];

export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(res, 'Validation failed', 422, errors.array().map((e) => ({ field: e.path, message: e.msg })));
  }
  next();
};
