import { Router } from 'express';
import { authenticate } from '../../middlewares/auth';
import { requireRole } from '../../middlewares/role';
import { validate } from '../../middlewares/validate';
import { asyncHandler } from '../../utils/asyncHandler';
import * as serviceController from './service.controller';
import { createServiceSchema, updateServiceSchema } from './service.validation';

const router = Router();

router.post(
  '/',
  authenticate,
  requireRole('barber', 'admin'),
  validate({ body: createServiceSchema }),
  asyncHandler(serviceController.create),
);
router.patch(
  '/:id',
  authenticate,
  requireRole('barber', 'admin'),
  validate({ body: updateServiceSchema }),
  asyncHandler(serviceController.update),
);
router.delete(
  '/:id',
  authenticate,
  requireRole('barber', 'admin'),
  asyncHandler(serviceController.remove),
);

export default router;
