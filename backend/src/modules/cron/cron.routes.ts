import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import * as cronController from './cron.controller';

const router = Router();

router.get('/reminders', asyncHandler(cronController.runReminders));

export default router;
