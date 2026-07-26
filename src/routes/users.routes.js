import { Router } from 'express';
import * as usersController from '../controllers/users.controller.js';
import { createRules, updateRules, validate } from '../validator/users.validator.js';
import authMiddleware from '../middleware/auth.middleware.js';

const router = Router();

router.use(authMiddleware);

router.get('/', usersController.getAllUsers);
router.get('/:id', usersController.getUserById);
router.post('/', createRules, validate, usersController.createUser);
router.put('/:id', updateRules, validate, usersController.updateUser);
router.delete('/:id', usersController.deleteUser);

export default router;
