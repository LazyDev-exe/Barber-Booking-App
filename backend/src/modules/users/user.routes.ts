import { Router } from 'express';
import { authenticate } from '../../middlewares/auth';
import { validate } from '../../middlewares/validate';
import { asyncHandler } from '../../utils/asyncHandler';
import * as userController from './user.controller';
import { fcmTokenSchema, updateProfileSchema } from './user.validation';

const router = Router();

router.patch('/me', authenticate, validate({ body: updateProfileSchema }), asyncHandler(userController.updateMe));
router.post('/fcm-token', authenticate, validate({ body: fcmTokenSchema }), asyncHandler(userController.addFcmToken));

export default router;
