import { Router } from 'express';
import { authenticate, optionalAuthenticate } from '../../middlewares/auth';
import { bookingRateLimiter } from '../../middlewares/rateLimit';
import { requireRole } from '../../middlewares/role';
import { validate } from '../../middlewares/validate';
import { asyncHandler } from '../../utils/asyncHandler';
import * as bookingController from './booking.controller';
import { cancelBookingSchema, createBookingSchema } from './booking.validation';

const router = Router();

// Customers can book directly as guests (name/email/phone) without signing in
router.post('/', bookingRateLimiter, optionalAuthenticate, validate({ body: createBookingSchema }), asyncHandler(bookingController.create));
router.get('/me', authenticate, asyncHandler(bookingController.listMine));
router.get('/shop', authenticate, requireRole('barber', 'admin'), asyncHandler(bookingController.listForShop));
router.patch('/:id/cancel', authenticate, validate({ body: cancelBookingSchema }), asyncHandler(bookingController.cancel));
router.patch('/:id/confirm', authenticate, requireRole('barber', 'admin'), asyncHandler(bookingController.confirm));
router.patch('/:id/complete', authenticate, requireRole('barber', 'admin'), asyncHandler(bookingController.complete));

export default router;
