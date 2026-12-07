import { ApiError } from '../../utils/ApiError';
import { toPublicUser } from '../auth/auth.service';
import { UserModel } from './user.model';

export async function updateUserProfile(
  userId: string,
  updates: { name?: string; phone?: string; avatarUrl?: string },
) {
  const user = await UserModel.findByIdAndUpdate(userId, updates, { new: true });
  if (!user) throw new ApiError(404, 'USER_NOT_FOUND', 'User not found.');
  return toPublicUser(user);
}

export async function registerFcmToken(userId: string, token: string) {
  const user = await UserModel.findByIdAndUpdate(
    userId,
    { $addToSet: { fcmTokens: token } },
    { new: true },
  );
  if (!user) throw new ApiError(404, 'USER_NOT_FOUND', 'User not found.');
  return { fcmTokensCount: user.fcmTokens.length };
}
