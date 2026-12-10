import { ApiError } from '../../utils/ApiError';
import { bumpCacheVersion } from '../../config/redis';
import { BarberShopModel } from '../barbers/barber.model';
import { ServiceCategory, ServiceModel } from './service.model';

export async function listShopServices(shopId: string) {
  const shop = await BarberShopModel.findById(shopId).lean();
  if (!shop) throw new ApiError(404, 'SHOP_NOT_FOUND', 'Barber shop not found.');
  return ServiceModel.find({ shopId, isActive: true }).sort({ price: 1 }).lean();
}

export async function createService(
  ownerId: string,
  userRole: string,
  input: {
    shopId: string;
    name: string;
    category: ServiceCategory;
    price: number;
    durationMin: number;
    description?: string;
  },
) {
  const shop = await BarberShopModel.findById(input.shopId);
  if (!shop) throw new ApiError(404, 'SHOP_NOT_FOUND', 'Barber shop not found.');
  if (userRole !== 'admin' && shop.ownerId.toString() !== ownerId) {
    throw new ApiError(403, 'FORBIDDEN', 'You can only add services to your own shop.');
  }

  const service = await ServiceModel.create(input);
  await bumpCacheVersion('shops');
  await bumpCacheVersion('slots');
  return service.toObject();
}

export async function updateService(
  serviceId: string,
  ownerId: string,
  userRole: string,
  updates: Partial<{
    name: string;
    category: ServiceCategory;
    price: number;
    durationMin: number;
    description: string;
    isActive: boolean;
  }>,
) {
  const service = await ServiceModel.findById(serviceId);
  if (!service) throw new ApiError(404, 'SERVICE_NOT_FOUND', 'Service not found.');

  const shop = await BarberShopModel.findById(service.shopId);
  if (!shop) throw new ApiError(404, 'SHOP_NOT_FOUND', 'Shop not found.');
  if (userRole !== 'admin' && shop.ownerId.toString() !== ownerId) {
    throw new ApiError(403, 'FORBIDDEN', 'You can only update services in your own shop.');
  }

  Object.assign(service, updates);
  await service.save();
  await bumpCacheVersion('shops');
  await bumpCacheVersion('slots');
  return service.toObject();
}

export async function deleteService(serviceId: string, ownerId: string, userRole: string) {
  const service = await ServiceModel.findById(serviceId);
  if (!service) throw new ApiError(404, 'SERVICE_NOT_FOUND', 'Service not found.');

  const shop = await BarberShopModel.findById(service.shopId);
  if (!shop) throw new ApiError(404, 'SHOP_NOT_FOUND', 'Shop not found.');
  if (userRole !== 'admin' && shop.ownerId.toString() !== ownerId) {
    throw new ApiError(403, 'FORBIDDEN', 'You can only delete services in your own shop.');
  }

  service.isActive = false;
  await service.save();
  await bumpCacheVersion('shops');
  await bumpCacheVersion('slots');
  return { deleted: true, id: service._id.toString() };
}
