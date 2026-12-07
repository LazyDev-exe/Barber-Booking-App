import mongoose from 'mongoose';
import { env } from './env';
import { logger } from './logger';

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var __mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = globalThis.__mongooseCache ?? { conn: null, promise: null };
globalThis.__mongooseCache = cached;

/**
 * Serverless-safe cached MongoDB connection singleton.
 * Reuses active connections across Vercel warm invocations to prevent Atlas pool exhaustion.
 */
export async function connectDB(uri = env.MONGODB_URI): Promise<typeof mongoose> {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (uri.includes('<db_password>') || uri.includes('<db_username>')) {
    throw new Error(
      'MONGODB_URI contains placeholder values. Set a real MongoDB Atlas URI in .env or Vercel Environment Variables (TODO(user)).',
    );
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        dbName: 'barberhub',
        serverSelectionTimeoutMS: 10000,
        maxPoolSize: 10,
      })
      .then((m) => {
        logger.info('MongoDB connected (cached singleton)');
        return m;
      })
      .catch((err) => {
        cached.promise = null;
        throw err;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

export async function disconnectDB(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  cached.conn = null;
  cached.promise = null;
}
