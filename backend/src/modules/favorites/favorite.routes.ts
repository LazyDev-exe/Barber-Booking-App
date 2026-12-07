import { Router } from 'express';
import { authenticate } from '../../middlewares/auth';
import { asyncHandler } from '../../utils/asyncHandler';
import * as favoriteController from './favorite.controller';

const router = Router();

router.get('/', authenticate, asyncHandler(favoriteController.list));
router.post('/:shopId', authenticate, asyncHandler(favoriteController.add));
router.delete('/:shopId', authenticate, asyncHandler(favoriteController.remove));

export default router;
