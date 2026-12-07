import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';
import { NextFunction, Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import { env } from '../config/env';
import { sendError } from '../utils/response';

const upstashEnabled = Boolean(env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN);

const upstashRedis = upstashEnabled
  ? new Redis({
      url: env.UPSTASH_REDIS_REST_URL,
      token: env.UPSTASH_REDIS_REST_TOKEN,
    })
  : null;

const upstashApiLimiter = upstashRedis
  ? new Ratelimit({
      redis: upstashRedis,
      limiter: Ratelimit.slidingWindow(200, '15 m'),
      prefix: 'bh:api',
    })
  : null;

const upstashAuthLimiter = upstashRedis
  ? new Ratelimit({
      redis: upstashRedis,
      limiter: Ratelimit.slidingWindow(30, '15 m'),
      prefix: 'bh:auth',
    })
  : null;

const localApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.NODE_ENV === 'test' ? 10000 : 300,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    data: null,
    error: { code: 'RATE_LIMITED', message: 'Too many requests, please try again later.' },
  },
});

const localAuthLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.NODE_ENV === 'test' ? 10000 : 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    data: null,
    error: { code: 'RATE_LIMITED', message: 'Too many authentication attempts, please wait and retry.' },
  },
});

function createLimiterMiddleware(
  upstashLimiter: Ratelimit | null,
  fallback: ReturnType<typeof rateLimit>,
) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    if (env.NODE_ENV === 'test' || !upstashLimiter) {
      fallback(req, res, next);
      return;
    }

    try {
      const ip = req.ip || req.socket.remoteAddress || 'unknown';
      const { success } = await upstashLimiter.limit(ip);
      if (!success) {
        sendError(res, 429, 'RATE_LIMITED', 'Too many requests, please try again later.');
        return;
      }
      next();
    } catch {
      // Fail open to local limiter if Upstash is temporarily unreachable
      fallback(req, res, next);
    }
  };
}

export const apiRateLimiter = createLimiterMiddleware(upstashApiLimiter, localApiLimiter);
export const authRateLimiter = createLimiterMiddleware(upstashAuthLimiter, localAuthLimiter);
