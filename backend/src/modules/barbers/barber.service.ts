import mongoose, { FilterQuery, PipelineStage } from 'mongoose';
import { ApiError } from '../../utils/ApiError';
import { bumpCacheVersion, cached } from '../../config/redis';
import { ServiceModel } from '../services/service.model';
import { StaffBarberModel } from '../staff/staff.model';
import { BarberShopModel, IBarberShop } from './barber.model';

export async function listBarbers(query: {
  q?: string;
  service?: string;
  verified?: 'true' | 'false';
  page: number;
  limit: number;
}) {
  const key = `list:${query.q ?? ''}|${query.service ?? ''}|${query.verified ?? ''}|${query.page}|${query.limit}`;
  return cached('shops', key, 60, () => listBarbersUncached(query));
}

async function listBarbersUncached(query: {
  q?: string;
  service?: string;
  verified?: 'true' | 'false';
  page: number;
  limit: number;
}) {
  const filter: FilterQuery<IBarberShop> = { isActive: true };
  if (query.verified !== undefined) {
    filter.isVerified = query.verified === 'true';
  }
  if (query.q) {
    const regex = new RegExp(query.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ shopName: regex }, { address: regex }, { description: regex }];
  }

  if (query.service) {
    const regex = new RegExp(query.service.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const matchingShopIds = await ServiceModel.distinct('shopId', {
      isActive: true,
      $or: [{ name: regex }, { category: regex }],
    });
    filter._id = { $in: matchingShopIds };
  }

  const skip = (query.page - 1) * query.limit;
  const [items, total] = await Promise.all([
    BarberShopModel.find(filter)
      .sort({ isVerified: -1, ratingAvg: -1, createdAt: -1 })
      .skip(skip)
      .limit(query.limit)
      .lean(),
    BarberShopModel.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
  };
}

export async function findNearbyBarbers(query: {
  lat: number;
  lng: number;
  radius: number;
  q?: string;
  service?: string;
  page: number;
  limit: number;
}) {
  const matchFilter: Record<string, unknown> = { isActive: true };

  if (query.q) {
    const regex = new RegExp(query.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    matchFilter.$or = [{ shopName: regex }, { address: regex }, { description: regex }];
  }

  if (query.service) {
    const regex = new RegExp(query.service.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const matchingShopIds = await ServiceModel.distinct('shopId', {
      isActive: true,
      $or: [{ name: regex }, { category: regex }],
    });
    matchFilter._id = { $in: matchingShopIds };
  }

  const skip = (query.page - 1) * query.limit;
  const pipeline: PipelineStage[] = [
    {
      $geoNear: {
        near: { type: 'Point', coordinates: [query.lng, query.lat] },
        distanceField: 'distanceMeters',
        maxDistance: query.radius,
        spherical: true,
        query: matchFilter,
      },
    },
    {
      $facet: {
        items: [{ $skip: skip }, { $limit: query.limit }],
        totalCount: [{ $count: 'count' }],
      },
    },
  ];

  const [result] = await BarberShopModel.aggregate(pipeline);
  const items = result?.items ?? [];
  const total = result?.totalCount?.[0]?.count ?? 0;

  return {
    items,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
  };
}

export async function getBarberById(id: string) {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, 'INVALID_ID', 'Invalid barber shop ID.');
  }
  return cached('shops', `detail:${id}`, 60, () => getBarberByIdUncached(id));
}

async function getBarberByIdUncached(id: string) {
  const shop = await BarberShopModel.findById(id).lean();
  if (!shop || !shop.isActive) {
    throw new ApiError(404, 'SHOP_NOT_FOUND', 'Barber shop not found.');
  }
  const [services, staff] = await Promise.all([
    ServiceModel.find({ shopId: shop._id, isActive: true }).sort({ price: 1 }).lean(),
    StaffBarberModel.find({ shopId: shop._id, isActive: true }).sort({ createdAt: 1 }).lean(),
  ]);
  return { ...shop, services, staff };
}

export async function getMyBarberShops(ownerId: string) {
  return BarberShopModel.find({ ownerId }).sort({ createdAt: -1 }).lean();
}

export async function createBarberShop(
  ownerId: string,
  input: {
    shopName: string;
    description?: string;
    address: string;
    lat: number;
    lng: number;
    phone: string;
    timezone?: string;
    workingHours?: IBarberShop['workingHours'];
    gallery?: string[];
  },
) {
  const shop = await BarberShopModel.create({
    ownerId,
    shopName: input.shopName,
    description: input.description,
    address: input.address,
    location: { type: 'Point', coordinates: [input.lng, input.lat] },
    phone: input.phone,
    timezone: input.timezone,
    ...(input.workingHours ? { workingHours: input.workingHours } : {}),
    ...(input.gallery ? { gallery: input.gallery } : {}),
  });
  await bumpCacheVersion('shops');
  return shop.toObject();
}

export async function updateBarberShop(
  shopId: string,
  userId: string,
  userRole: string,
  input: Partial<{
    shopName: string;
    description: string;
    address: string;
    lat: number;
    lng: number;
    phone: string;
    timezone: string;
    workingHours: IBarberShop['workingHours'];
    gallery: string[];
  }>,
) {
  const shop = await BarberShopModel.findById(shopId);
  if (!shop) {
    throw new ApiError(404, 'SHOP_NOT_FOUND', 'Barber shop not found.');
  }
  if (userRole !== 'admin' && shop.ownerId.toString() !== userId) {
    throw new ApiError(403, 'FORBIDDEN', 'You can only update your own barber shop.');
  }

  if (input.shopName !== undefined) shop.shopName = input.shopName;
  if (input.description !== undefined) shop.description = input.description;
  if (input.address !== undefined) shop.address = input.address;
  if (input.phone !== undefined) shop.phone = input.phone;
  if (input.timezone !== undefined) shop.timezone = input.timezone;
  if (input.workingHours !== undefined) shop.workingHours = input.workingHours;
  if (input.gallery !== undefined) shop.gallery = input.gallery;
  if (input.lat !== undefined && input.lng !== undefined) {
    shop.location = { type: 'Point', coordinates: [input.lng, input.lat] };
  }

  await shop.save();
  await bumpCacheVersion('shops');
  await bumpCacheVersion('slots');
  return shop.toObject();
}
