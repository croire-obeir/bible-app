import express from 'express';
import { signup, login, googleLogin } from '../controllers/authController.js';
import {
    sendVerificationEmail,
    verifyEmail
} from '../controllers/emailVerificationController.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import verifyToken from '../middleware/auth.js';

const router = express.Router();

router.post('/signup', authLimiter, signup);
router.post('/login', authLimiter, login);
router.post('/google-login', authLimiter, googleLogin);

// Email verification
router.post('/send-verification', verifyToken, authLimiter, sendVerificationEmail);
router.get('/verify-email', verifyEmail);

export default router;