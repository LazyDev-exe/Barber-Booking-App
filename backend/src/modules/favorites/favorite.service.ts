import { ApiError } from '../../utils/ApiError';
import { BarberShopModel } from '../barbers/barber.model';
import { FavoriteModel } from './favorite.model';

export async function addFavorite(userId: string, shopId: string) {
  const shop = await BarberShopModel.findById(shopId).lean();
  if (!shop || !shop.isActive) {
    throw new ApiError(404, 'SHOP_NOT_FOUND', 'Barber shop not found.');
  }

  const favorite = await FavoriteModel.findOneAndUpdate(
    { userId, shopId },
    { userId, shopId },
    { upsert: true, new: true },
  ).lean();

  return favorite;
}

export async function removeFavorite(userId: string, shopId: string) {
  await FavoriteModel.deleteOne({ userId, shopId });
  return { removed: true, shopId };
}

export async function listFavorites(userId: string) {
  return FavoriteModel.find({ userId })
    .populate('shopId', 'shopName address ratingAvg ratingCount gallery phone isVerified')
    .sort({ createdAt: -1 })
    .lean();
}
