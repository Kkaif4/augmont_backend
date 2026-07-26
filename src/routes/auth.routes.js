import { Router } from 'express';
import { login } from '../controllers/auth.controller.js';
import { loginRules, validate } from '../validator/auth.validator.js';

const router = Router();

router.post('/login', loginRules, validate, login);

export default router;
