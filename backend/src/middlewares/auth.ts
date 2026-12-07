import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { UserModel, UserRole } from '../modules/users/user.model';
import { ApiError } from '../utils/ApiError';

export const ACCESS_COOKIE_NAME = 'bh_access_token';
export const REFRESH_COOKIE_NAME = 'bh_refresh_token';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

interface AccessTokenPayload {
  sub: string;
  role: UserRole;
  ver: number;
  type: 'access';
}

function extractAccessToken(req: Request): string | null {
  const cookieToken = req.cookies?.[ACCESS_COOKIE_NAME];
  if (typeof cookieToken === 'string' && cookieToken.trim()) {
    return cookieToken.trim();
  }

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice('Bearer '.length).trim();
  }

  return null;
}

export async function optionalAuthenticate(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const token = extractAccessToken(req);
    if (!token) {
      next();
      return;
    }
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET, {
      issuer: 'barberhub',
    }) as AccessTokenPayload;
    if (payload.type === 'access' && typeof payload.sub === 'string') {
      const user = await UserModel.findById(payload.sub);
      if (user && user.tokenVersion === payload.ver) {
        req.user = {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          role: user.role,
        };
      }
    }
  } catch {
    // Ignore invalid/expired token for optional guest routes
  }
  next();
}

export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const token = extractAccessToken(req);
    if (!token) {
      throw new ApiError(401, 'UNAUTHORIZED', 'Authentication required.');
    }

    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET, {
      issuer: 'barberhub',
    }) as AccessTokenPayload;

    if (payload.type !== 'access' || typeof payload.sub !== 'string') {
      throw new ApiError(401, 'INVALID_TOKEN', 'Invalid access token.');
    }

    const user = await UserModel.findById(payload.sub);
    if (!user || user.tokenVersion !== payload.ver) {
      throw new ApiError(401, 'TOKEN_REVOKED', 'Session expired. Please sign in again.');
    }

    req.user = {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
    };

    next();
  } catch (err) {
    if (err instanceof ApiError) {
      next(err);
      return;
    }
    next(new ApiError(401, 'INVALID_TOKEN', 'Invalid or expired access token.'));
  }
}
