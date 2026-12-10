import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { NextFunction, Request, Response } from 'express';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import swaggerUi from 'swagger-ui-express';
import { connectDB } from './config/db';
import { env } from './config/env';
import { logger } from './config/logger';
import { redis } from './config/redis';
import { swaggerDocument } from './config/swagger';
import { errorHandler, notFoundHandler } from './middlewares/error';
import { apiRateLimiter } from './middlewares/rateLimit';
import adminRoutes from './modules/admin/admin.routes';
import authRoutes from './modules/auth/auth.routes';
import barberRoutes from './modules/barbers/barber.routes';
import bookingRoutes from './modules/bookings/booking.routes';
import cronRoutes from './modules/cron/cron.routes';
import favoriteRoutes from './modules/favorites/favorite.routes';
import notificationRoutes from './modules/notifications/notification.routes';
import offerRoutes from './modules/offers/offer.routes';
import paymentRoutes from './modules/payments/payment.routes';
import reviewRoutes from './modules/reviews/review.routes';
import serviceRoutes from './modules/services/service.routes';
import staffRoutes from './modules/staff/staff.routes';
import userRoutes from './modules/users/user.routes';
import { sendSuccess } from './utils/response';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()),
      credentials: true,
    }),
  );
  app.use(cookieParser());

  if (env.NODE_ENV !== 'test') {
    app.use(pinoHttp({ logger }));
  }

  // Health & Swagger docs (no DB needed)
  app.get('/api/health', async (_req, res) => {
    let redisStatus: 'disabled' | 'ok' | 'error' = 'disabled';
    if (redis) {
      try {
        await redis.ping();
        redisStatus = 'ok';
      } catch {
        redisStatus = 'error';
      }
    }
    sendSuccess(res, { status: 'ok', service: 'barberhub-api', env: env.NODE_ENV, redis: redisStatus });
  });
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

  // Ensure cached MongoDB connection on serverless warm/cold starts
  app.use('/api', async (req: Request, _res: Response, next: NextFunction) => {
    if (env.NODE_ENV === 'test' || req.path === '/health' || req.path.startsWith('/docs')) {
      next();
      return;
    }
    try {
      await connectDB();
      next();
    } catch (err) {
      next(err);
    }
  });

  // Stripe webhook MUST receive raw body BEFORE express.json()
  app.use('/api/payments', paymentRoutes);

  app.use(express.json({ limit: '8mb' }));
  app.use('/api', apiRateLimiter);

  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/shops', barberRoutes);
  app.use('/api/barbers', barberRoutes); // backwards-compatible alias
  app.use('/api/services', serviceRoutes);
  app.use('/api/staff', staffRoutes);
  app.use('/api/bookings', bookingRoutes);
  app.use('/api/reviews', reviewRoutes);
  app.use('/api/offers', offerRoutes);
  app.use('/api/favorites', favoriteRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/cron', cronRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export const app = createApp();
export default app;
