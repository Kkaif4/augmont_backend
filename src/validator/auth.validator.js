import { body, validationResult } from 'express-validator';
import { sendError } from '../utils/response.js';

export const loginRules = [
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(res, 'Validation failed', 422, errors.array().map((e) => ({ field: e.path, message: e.msg })));
  }
  next();
};
