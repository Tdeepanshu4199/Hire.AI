import { Router } from 'express';
import { register, login, me, changePassword } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireDb } from '../middleware/dbReadyMiddleware.js';
import { authLimiter } from '../middleware/rateLimitMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  registerSchema,
  loginSchema,
  changePasswordSchema,
} from '../validators/authValidator.js';

const router = Router();

router.use(requireDb);

router.post('/register', authLimiter, validate(registerSchema), register);
router.post('/login', authLimiter, validate(loginSchema), login);
router.get('/me', protect, me);
router.patch('/password', protect, validate(changePasswordSchema), changePassword);

export default router;
