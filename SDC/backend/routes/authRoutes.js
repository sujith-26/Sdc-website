import { Router } from 'express';
import { login, register, getMe, changePassword, getUsers, deleteUser } from '../controllers/authController.js';
import protect from '../middleware/auth.js';
import { loginRules, registerRules, changePasswordRules } from '../utils/validators.js';

const router = Router();

router.post('/login', loginRules, login);
router.post('/register', protect, registerRules, register);
router.get('/me', protect, getMe);
router.put('/change-password', protect, changePasswordRules, changePassword);
router.get('/users', protect, getUsers);
router.delete('/users/:id', protect, deleteUser);

export default router;
