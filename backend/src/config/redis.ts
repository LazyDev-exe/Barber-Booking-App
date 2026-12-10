import { Redis } from '@upstash/redis';
import { env } from './env';
import { logger } from './logger';

/**
 * Shared Upstash Redis (REST/HTTP) client — serverless friendly, no persistent TCP connection.
 * Disabled automatically when credentials are missing or when running tests.
 */
const hasCredentials = Boolean(env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN);

export const redis: Redis | null =
  hasCredentials && env.NODE_ENV !== 'test'
    ? new Redis({
        url: env.UPSTASH_REDIS_REST_URL,
        token: env.UPSTASH_REDIS_REST_TOKEN,
      })
    : null;

export const isRedisEnabled = (): boolean => redis !== null;

/** Namespaced version counters let us invalidate whole groups of cached keys with a single INCR. */
export type CacheNamespace = 'shops' | 'slots';

async function getVersion(ns: CacheNamespace): Promise<number> {
  if (!redis) return 0;
  try {
    const v = await redis.get<number>(`bh:ver:${ns}`);
    return Number(v) || 0;
  } catch {
    return 0;
  }
}

export async function bumpCacheVersion(ns: CacheNamespace): Promise<void> {
  if (!redis) return;
  try {
    await redis.incr(`bh:ver:${ns}`);
  } catch (err) {
    logger.warn({ err, ns }, 'Redis cache invalidation failed');
  }
}

/**
 * Read-through cache. Falls back to the loader transparently if Redis is
 * disabled/unreachable, so Redis never becomes a hard dependency.
 */
export async function cached<T>(
  ns: CacheNamespace,
  key: string,
  ttlSeconds: number,
  loader: () => Promise<T>,
): Promise<T> {
  if (!redis) return loader();

  let fullKey = '';
  try {
    const version = await getVersion(ns);
    fullKey = `bh:cache:${ns}:v${version}:${key}`;
    const hit = await redis.get<T>(fullKey);
    if (hit !== null && hit !== undefined) return hit;
  } catch (err) {
    logger.warn({ err, ns }, 'Redis cache read failed; using database');
    return loader();
  }

  const fresh = await loader();
  try {
    // Upstash auto-serializes objects to JSON and auto-parses on read
    await redis.set(fullKey, fresh as unknown as string, { ex: ttlSeconds });
  } catch (err) {
    logger.warn({ err, ns }, 'Redis cache write failed');
  }
  return fresh;
}
