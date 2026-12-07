import { Router } from 'express';
import { authenticate } from '../../middlewares/auth';
import { authRateLimiter } from '../../middlewares/rateLimit';
import { validate } from '../../middlewares/validate';
import { asyncHandler } from '../../utils/asyncHandler';
import * as authController from './auth.controller';
import { loginSchema, refreshSchema, registerSchema } from './auth.validation';

const router = Router();

router.post('/register', authRateLimiter, validate({ body: registerSchema }), asyncHandler(authController.register));
router.post('/login', authRateLimiter, validate({ body: loginSchema }), asyncHandler(authController.login));
router.post('/refresh', authRateLimiter, validate({ body: refreshSchema }), asyncHandler(authController.refresh));
router.post('/logout', authenticate, asyncHandler(authController.logout));
router.get('/me', authenticate, asyncHandler(authController.me));

export default router;
