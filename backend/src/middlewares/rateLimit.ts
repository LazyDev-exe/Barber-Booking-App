import { Ratelimit } from '@upstash/ratelimit';
import { NextFunction, Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import { redis } from '../config/redis';
import { env } from '../config/env';
import { sendError } from '../utils/response';

function makeUpstash(limit: number, window: `${number} ${'s' | 'm' | 'h'}`, prefix: string) {
  return redis
    ? new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(limit, window),
        prefix,
        analytics: false,
      })
    : null;
}

function makeLocal(limit: number, windowMs: number, message: string) {
  return rateLimit({
    windowMs,
    limit: env.NODE_ENV === 'test' ? 10000 : limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { success: false, data: null, error: { code: 'RATE_LIMITED', message } },
  });
}

function createLimiterMiddleware(
  upstashLimiter: Ratelimit | null,
  fallback: ReturnType<typeof rateLimit>,
  message: string,
) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    if (env.NODE_ENV === 'test' || !upstashLimiter) {
      fallback(req, res, next);
      return;
    }

    try {
      const ip = req.ip || req.socket.remoteAddress || 'unknown';
      const { success, limit, remaining, reset } = await upstashLimiter.limit(ip);
      res.setHeader('X-RateLimit-Limit', String(limit));
      res.setHeader('X-RateLimit-Remaining', String(remaining));
      res.setHeader('X-RateLimit-Reset', String(reset));
      if (!success) {
        sendError(res, 429, 'RATE_LIMITED', message);
        return;
      }
      next();
    } catch {
      // Redis temporarily unreachable — degrade to the in-memory limiter
      fallback(req, res, next);
    }
  };
}

const API_MSG = 'Too many requests, please try again later.';
const AUTH_MSG = 'Too many authentication attempts, please wait and retry.';
const BOOKING_MSG = 'Too many booking attempts. Please wait a few minutes and try again.';

// General API traffic: 200 req / 15 min per IP
export const apiRateLimiter = createLimiterMiddleware(
  makeUpstash(200, '15 m', 'bh:rl:api'),
  makeLocal(300, 15 * 60 * 1000, API_MSG),
  API_MSG,
);

// Login / register / refresh: 30 req / 15 min per IP (brute-force protection)
export const authRateLimiter = createLimiterMiddleware(
  makeUpstash(30, '15 m', 'bh:rl:auth'),
  makeLocal(30, 15 * 60 * 1000, AUTH_MSG),
  AUTH_MSG,
);

// Guest bookings & checkout: 12 req / 10 min per IP (spam / slot-hogging protection)
export const bookingRateLimiter = createLimiterMiddleware(
  makeUpstash(12, '10 m', 'bh:rl:booking'),
  makeLocal(12, 10 * 60 * 1000, BOOKING_MSG),
  BOOKING_MSG,
);
