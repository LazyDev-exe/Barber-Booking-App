import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { env } from '../../config/env';
import { ApiError } from '../../utils/ApiError';
import { IUser, UserModel, UserRole } from '../users/user.model';

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  avatarUrl?: string;
  createdAt: Date;
}

export function toPublicUser(user: IUser): PublicUser {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    avatarUrl: user.avatarUrl,
    createdAt: user.createdAt,
  };
}

function issueTokens(user: IUser): { accessToken: string; refreshToken: string } {
  const accessOptions: SignOptions = {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN as SignOptions['expiresIn'],
    issuer: 'barberhub',
  };
  const refreshOptions: SignOptions = {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN as SignOptions['expiresIn'],
    issuer: 'barberhub',
  };

  const accessToken = jwt.sign(
    { sub: user._id.toString(), role: user.role, ver: user.tokenVersion, type: 'access' },
    env.JWT_ACCESS_SECRET,
    accessOptions,
  );

  const refreshToken = jwt.sign(
    { sub: user._id.toString(), role: user.role, ver: user.tokenVersion, type: 'refresh' },
    env.JWT_REFRESH_SECRET,
    refreshOptions,
  );

  return { accessToken, refreshToken };
}

export async function registerUser(input: {
  name: string;
  email: string;
  phone?: string;
  password: string;
  role: 'customer' | 'barber';
}) {
  const email = input.email.toLowerCase();
  const existing = await UserModel.findOne({ email });
  if (existing) {
    throw new ApiError(409, 'EMAIL_TAKEN', 'An account with this email already exists.');
  }

  const passwordHash = await bcrypt.hash(input.password, 12);
  const user = await UserModel.create({
    name: input.name,
    email,
    phone: input.phone,
    passwordHash,
    role: input.role,
  });

  const tokens = issueTokens(user);
  return { user: toPublicUser(user), ...tokens };
}

export async function loginUser(input: { email: string; password: string }) {
  const email = input.email.toLowerCase();
  const user = await UserModel.findOne({ email }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
    throw new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
  }

  const tokens = issueTokens(user);
  return { user: toPublicUser(user), ...tokens };
}

export async function refreshUserSession(refreshToken: string) {
  try {
    const payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET, {
      issuer: 'barberhub',
    }) as { sub: string; ver: number; type: string };

    if (payload.type !== 'refresh' || typeof payload.sub !== 'string') {
      throw new ApiError(401, 'INVALID_REFRESH_TOKEN', 'Invalid refresh token.');
    }

    const user = await UserModel.findById(payload.sub);
    if (!user || user.tokenVersion !== payload.ver) {
      throw new ApiError(401, 'TOKEN_REVOKED', 'Refresh token has been revoked.');
    }

    const tokens = issueTokens(user);
    return { user: toPublicUser(user), ...tokens };
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(401, 'INVALID_REFRESH_TOKEN', 'Invalid or expired refresh token.');
  }
}

export async function logoutUser(userId: string) {
  await UserModel.findByIdAndUpdate(userId, { $inc: { tokenVersion: 1 } });
  return { loggedOut: true };
}

export async function getCurrentUser(userId: string) {
  const user = await UserModel.findById(userId);
  if (!user) {
    throw new ApiError(404, 'USER_NOT_FOUND', 'User not found.');
  }
  return toPublicUser(user);
}
