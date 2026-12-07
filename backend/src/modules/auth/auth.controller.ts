import { CookieOptions, Request, Response } from 'express';
import { env } from '../../config/env';
import { ACCESS_COOKIE_NAME, REFRESH_COOKIE_NAME } from '../../middlewares/auth';
import { ApiError } from '../../utils/ApiError';
import { sendSuccess } from '../../utils/response';
import * as authService from './auth.service';

function cookieBaseOptions(maxAgeMs: number): CookieOptions {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: maxAgeMs,
  };
}

function setAuthCookies(res: Response, accessToken: string, refreshToken: string) {
  res.cookie(ACCESS_COOKIE_NAME, accessToken, cookieBaseOptions(15 * 60 * 1000));
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, cookieBaseOptions(7 * 24 * 60 * 60 * 1000));
}

function clearAuthCookies(res: Response) {
  res.clearCookie(ACCESS_COOKIE_NAME, { path: '/' });
  res.clearCookie(REFRESH_COOKIE_NAME, { path: '/' });
}

export async function register(req: Request, res: Response) {
  const result = await authService.registerUser(req.body);
  setAuthCookies(res, result.accessToken, result.refreshToken);
  sendSuccess(res, result, 201);
}

export async function login(req: Request, res: Response) {
  const result = await authService.loginUser(req.body);
  setAuthCookies(res, result.accessToken, result.refreshToken);
  sendSuccess(res, result, 200);
}

export async function refresh(req: Request, res: Response) {
  const token = req.cookies?.[REFRESH_COOKIE_NAME] || req.body?.refreshToken;
  if (!token || typeof token !== 'string') {
    throw new ApiError(401, 'MISSING_REFRESH_TOKEN', 'Refresh token is required.');
  }
  const result = await authService.refreshUserSession(token);
  setAuthCookies(res, result.accessToken, result.refreshToken);
  sendSuccess(res, result, 200);
}

export async function logout(req: Request, res: Response) {
  const result = await authService.logoutUser(req.user!.id);
  clearAuthCookies(res);
  sendSuccess(res, result, 200);
}

export async function me(req: Request, res: Response) {
  const user = await authService.getCurrentUser(req.user!.id);
  sendSuccess(res, { user }, 200);
}
