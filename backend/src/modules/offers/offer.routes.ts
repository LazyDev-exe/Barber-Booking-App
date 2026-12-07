import { Router } from 'express';
import { authenticate } from '../../middlewares/auth';
import { requireRole } from '../../middlewares/role';
import { validate } from '../../middlewares/validate';
import { asyncHandler } from '../../utils/asyncHandler';
import * as offerController from './offer.controller';
import { createOfferSchema, validateOfferSchema } from './offer.validation';

const router = Router();

router.get('/', asyncHandler(offerController.list));
router.post('/validate', validate({ body: validateOfferSchema }), asyncHandler(offerController.validateCode));
router.post(
  '/',
  authenticate,
  requireRole('barber', 'admin'),
  validate({ body: createOfferSchema }),
  asyncHandler(offerController.create),
);

export default router;
