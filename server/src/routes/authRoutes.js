import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { register, login, getMe } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

// Throttle brute-force attempts on the auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 50,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts — please try again in 15 minutes' },
});

router.use(authLimiter);

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);

export default router;
