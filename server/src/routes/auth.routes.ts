import { Router } from 'express';
import { validate } from '../middleware/validate';
import { requireAuth } from '../middleware/auth';
import { authLimiter } from '../middleware/rateLimit';
import {
  demoLogin,
  login,
  logout,
  me,
  refresh,
  register,
  updateMe,
} from '../controllers/auth.controller';
import { loginSchema, registerSchema, updateMeSchema } from '../validators/auth.validators';

const router = Router();

router.post('/register', authLimiter, validate(registerSchema), register);
router.post('/login', authLimiter, validate(loginSchema), login);
router.post('/demo', authLimiter, demoLogin);
router.post('/refresh', refresh);
router.post('/logout', logout);
router.get('/me', requireAuth, me);
router.patch('/me', requireAuth, validate(updateMeSchema), updateMe);

export default router;
