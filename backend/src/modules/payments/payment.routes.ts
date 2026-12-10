import express, { Router } from 'express';
import { optionalAuthenticate } from '../../middlewares/auth';
import { bookingRateLimiter } from '../../middlewares/rateLimit';
import { validate } from '../../middlewares/validate';
import { asyncHandler } from '../../utils/asyncHandler';
import * as paymentController from './payment.controller';
import { createCheckoutSchema } from './payment.validation';

const router = Router();

router.post(
  '/checkout',
  bookingRateLimiter,
  express.json({ limit: '1mb' }),
  optionalAuthenticate,
  validate({ body: createCheckoutSchema }),
  asyncHandler(paymentController.checkout),
);

// Raw body is preserved for Stripe signature verification
router.post(
  '/webhook',
  express.raw({ type: 'application/json' }),
  asyncHandler(paymentController.webhook),
);

export default router;
