import { Router } from 'express';
import { authenticate } from '../../middlewares/auth';
import { requireRole } from '../../middlewares/role';
import { validate } from '../../middlewares/validate';
import { asyncHandler } from '../../utils/asyncHandler';
import * as reviewController from '../reviews/review.controller';
import * as serviceController from '../services/service.controller';
import * as slotController from '../slots/slot.controller';
import * as staffController from '../staff/staff.controller';
import { getSlotsQuerySchema } from '../slots/slot.validation';
import * as barberController from './barber.controller';
import {
  createBarberShopSchema,
  listBarbersQuerySchema,
  nearbyBarbersQuerySchema,
  updateBarberShopSchema,
} from './barber.validation';

const router = Router();

router.get('/', validate({ query: listBarbersQuerySchema }), asyncHandler(barberController.list));
router.get('/nearby', validate({ query: nearbyBarbersQuerySchema }), asyncHandler(barberController.nearby));
router.get('/mine', authenticate, requireRole('barber', 'admin'), asyncHandler(barberController.getMine));
router.get('/:id', asyncHandler(barberController.getById));
router.get('/:id/services', asyncHandler(serviceController.listByShop));
router.get('/:id/staff', asyncHandler(staffController.listByShop));
router.get('/:id/slots', validate({ query: getSlotsQuerySchema }), asyncHandler(slotController.getSlots));
router.get('/:id/reviews', asyncHandler(reviewController.listByShop));

router.post(
  '/',
  authenticate,
  requireRole('barber', 'admin'),
  validate({ body: createBarberShopSchema }),
  asyncHandler(barberController.create),
);
router.patch(
  '/:id',
  authenticate,
  requireRole('barber', 'admin'),
  validate({ body: updateBarberShopSchema }),
  asyncHandler(barberController.update),
);

export default router;
