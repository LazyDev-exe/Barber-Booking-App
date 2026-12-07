import { Router } from 'express';
import { authenticate } from '../../middlewares/auth';
import { validate } from '../../middlewares/validate';
import { asyncHandler } from '../../utils/asyncHandler';
import * as reviewController from './review.controller';
import { createReviewSchema, updateReviewSchema } from './review.validation';

const router = Router();

router.post('/', authenticate, validate({ body: createReviewSchema }), asyncHandler(reviewController.create));
router.patch('/:id', authenticate, validate({ body: updateReviewSchema }), asyncHandler(reviewController.update));

export default router;
