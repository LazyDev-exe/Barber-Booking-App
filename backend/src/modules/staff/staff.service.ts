import { ApiError } from '../../utils/ApiError';
import { bumpCacheVersion } from '../../config/redis';
import { BarberShopModel } from '../barbers/barber.model';
import { StaffBarberModel } from './staff.model';

export async function listShopStaff(shopId: string, includeInactive = false) {
  const filter: Record<string, unknown> = { shopId };
  if (!includeInactive) filter.isActive = true;
  return StaffBarberModel.find(filter).sort({ createdAt: 1 }).lean();
}

export async function createStaff(
  ownerId: string,
  userRole: string,
  input: {
    shopId: string;
    name: string;
    specialty: string;
    experienceYears: number;
    bio?: string;
    phone?: string;
    avatarUrl?: string;
  },
) {
  const shop = await BarberShopModel.findById(input.shopId);
  if (!shop) throw new ApiError(404, 'SHOP_NOT_FOUND', 'Barber shop not found.');
  if (userRole !== 'admin' && shop.ownerId.toString() !== ownerId) {
    throw new ApiError(403, 'FORBIDDEN', 'You can only manage barbers in your own shop.');
  }
  const staff = await StaffBarberModel.create(input);
  await bumpCacheVersion('shops');
  return staff.toObject();
}

export async function updateStaff(
  staffId: string,
  ownerId: string,
  userRole: string,
  updates: Partial<{
    name: string;
    specialty: string;
    experienceYears: number;
    bio: string;
    phone: string;
    avatarUrl: string;
    isActive: boolean;
  }>,
) {
  const staff = await StaffBarberModel.findById(staffId);
  if (!staff) throw new ApiError(404, 'STAFF_NOT_FOUND', 'Barber staff member not found.');

  const shop = await BarberShopModel.findById(staff.shopId);
  if (!shop) throw new ApiError(404, 'SHOP_NOT_FOUND', 'Shop not found.');
  if (userRole !== 'admin' && shop.ownerId.toString() !== ownerId) {
    throw new ApiError(403, 'FORBIDDEN', 'You can only update barbers in your own shop.');
  }

  Object.assign(staff, updates);
  await staff.save();
  await bumpCacheVersion('shops');
  await bumpCacheVersion('slots');
  return staff.toObject();
}

export async function deleteStaff(staffId: string, ownerId: string, userRole: string) {
  const staff = await StaffBarberModel.findById(staffId);
  if (!staff) throw new ApiError(404, 'STAFF_NOT_FOUND', 'Barber staff member not found.');

  const shop = await BarberShopModel.findById(staff.shopId);
  if (!shop) throw new ApiError(404, 'SHOP_NOT_FOUND', 'Shop not found.');
  if (userRole !== 'admin' && shop.ownerId.toString() !== ownerId) {
    throw new ApiError(403, 'FORBIDDEN', 'You can only remove barbers from your own shop.');
  }

  await staff.deleteOne();
  await bumpCacheVersion('shops');
  await bumpCacheVersion('slots');
  return { deleted: true, id: staffId };
}
