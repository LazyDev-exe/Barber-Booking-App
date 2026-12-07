import { Router } from 'express';
import { authenticate } from '../../middlewares/auth';
import { asyncHandler } from '../../utils/asyncHandler';
import * as notificationController from './notification.controller';

const router = Router();

router.get('/', authenticate, asyncHandler(notificationController.listMine));
router.patch('/:id/read', authenticate, asyncHandler(notificationController.markRead));

export default router;
