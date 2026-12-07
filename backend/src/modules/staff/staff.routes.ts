import { Router } from 'express';
import { authenticate } from '../../middlewares/auth';
import { requireRole } from '../../middlewares/role';
import { validate } from '../../middlewares/validate';
import { asyncHandler } from '../../utils/asyncHandler';
import * as staffController from './staff.controller';
import { createStaffSchema, updateStaffSchema } from './staff.validation';

const router = Router();

router.post(
  '/',
  authenticate,
  requireRole('barber', 'admin'),
  validate({ body: createStaffSchema }),
  asyncHandler(staffController.create),
);
router.patch(
  '/:id',
  authenticate,
  requireRole('barber', 'admin'),
  validate({ body: updateStaffSchema }),
  asyncHandler(staffController.update),
);
router.delete(
  '/:id',
  authenticate,
  requireRole('barber', 'admin'),
  asyncHandler(staffController.remove),
);

export default router;
