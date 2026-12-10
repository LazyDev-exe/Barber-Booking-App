import { ApiError } from '../../utils/ApiError';
import { bumpCacheVersion } from '../../config/redis';
import { BarberShopModel } from '../barbers/barber.model';
import { BookingModel } from '../bookings/booking.model';
import { OfferModel } from '../offers/offer.model';
import { ServiceModel } from '../services/service.model';
import { StaffBarberModel } from '../staff/staff.model';
import { UserModel } from '../users/user.model';

export async function getPlatformStats() {
  const [usersCount, shopsCount, verifiedShopsCount, staffCount, bookingsCount, revenueAgg] =
    await Promise.all([
      UserModel.countDocuments(),
      BarberShopModel.countDocuments(),
      BarberShopModel.countDocuments({ isVerified: true }),
      StaffBarberModel.countDocuments({ isActive: true }),
      BookingModel.countDocuments(),
      BookingModel.aggregate([
        { $match: { status: { $in: ['confirmed', 'completed'] } } },
        { $group: { _id: null, total: { $sum: '$totalPrice' } } },
      ]),
    ]);

  return {
    usersCount,
    shopsCount,
    verifiedShopsCount,
    pendingVerificationCount: shopsCount - verifiedShopsCount,
    staffCount,
    bookingsCount,
    grossBookingValue: revenueAgg[0]?.total ?? 0,
  };
}

export async function listUsers(page = 1, limit = 30) {
  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    UserModel.find().select('-passwordHash').sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    UserModel.countDocuments(),
  ]);
  return { items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
}

export async function deleteUser(userId: string, actingAdminId: string) {
  if (userId === actingAdminId) {
    throw new ApiError(400, 'CANNOT_DELETE_SELF', 'You cannot delete your own super admin account.');
  }
  const user = await UserModel.findByIdAndDelete(userId);
  if (!user) throw new ApiError(404, 'USER_NOT_FOUND', 'User not found.');
  return { deleted: true, id: userId };
}

export async function listAllShops(page = 1, limit = 30) {
  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    BarberShopModel.find()
      .populate('ownerId', 'name email phone')
      .sort({ isVerified: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    BarberShopModel.countDocuments(),
  ]);
  return { items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
}

export async function verifyShop(shopId: string, isVerified: boolean) {
  const shop = await BarberShopModel.findByIdAndUpdate(shopId, { isVerified }, { new: true }).lean();
  if (!shop) throw new ApiError(404, 'SHOP_NOT_FOUND', 'Barber shop not found.');
  await bumpCacheVersion('shops');
  return shop;
}

export async function toggleShopActive(shopId: string, isActive: boolean) {
  const shop = await BarberShopModel.findByIdAndUpdate(shopId, { isActive }, { new: true }).lean();
  if (!shop) throw new ApiError(404, 'SHOP_NOT_FOUND', 'Barber shop not found.');
  await bumpCacheVersion('shops');
  await bumpCacheVersion('slots');
  return shop;
}

export async function deleteShop(shopId: string) {
  const shop = await BarberShopModel.findByIdAndDelete(shopId);
  if (!shop) throw new ApiError(404, 'SHOP_NOT_FOUND', 'Barber shop not found.');
  await Promise.all([
    ServiceModel.deleteMany({ shopId }),
    StaffBarberModel.deleteMany({ shopId }),
  ]);
  await bumpCacheVersion('shops');
  await bumpCacheVersion('slots');
  return { deleted: true, id: shopId };
}

export async function listAllBookings(page = 1, limit = 30) {
  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    BookingModel.find()
      .populate('shopId', 'shopName address')
      .populate('staffId', 'name specialty')
      .populate('serviceIds', 'name price')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    BookingModel.countDocuments(),
  ]);
  return { items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
}

export async function listAllOffers() {
  return OfferModel.find().sort({ createdAt: -1 }).lean();
}

export async function deleteOffer(offerId: string) {
  const offer = await OfferModel.findByIdAndDelete(offerId);
  if (!offer) throw new ApiError(404, 'OFFER_NOT_FOUND', 'Offer not found.');
  return { deleted: true, id: offerId };
}
