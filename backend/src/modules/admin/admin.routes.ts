import { Router } from 'express';
import { authenticate } from '../../middlewares/auth';
import { requireRole } from '../../middlewares/role';
import { asyncHandler } from '../../utils/asyncHandler';
import * as adminController from './admin.controller';

const router = Router();

router.use(authenticate, requireRole('admin'));

router.get('/stats', asyncHandler(adminController.stats));
router.get('/users', asyncHandler(adminController.users));
router.delete('/users/:id', asyncHandler(adminController.removeUser));
router.get('/shops', asyncHandler(adminController.shops));
router.patch('/shops/:id/verify', asyncHandler(adminController.verifyShop));
router.patch('/shops/:id/status', asyncHandler(adminController.setShopActive));
router.delete('/shops/:id', asyncHandler(adminController.removeShop));
router.get('/bookings', asyncHandler(adminController.bookings));
router.get('/offers', asyncHandler(adminController.offers));
router.delete('/offers/:id', asyncHandler(adminController.removeOffer));

export default router;
