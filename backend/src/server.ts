import { app } from './app';
import { connectDB } from './config/db';
import { env } from './config/env';
import { logger } from './config/logger';
import { ensureSuperAdmin } from './seed/ensureAdmin';

async function start() {
  try {
    await connectDB();
    const adminResult = await ensureSuperAdmin();
    logger.info({ email: adminResult.email, created: adminResult.created }, 'Super Admin ready');
  } catch (err) {
    logger.warn({ err }, 'Starting without initial DB connection; configure MONGODB_URI in backend/.env');
  }

  app.listen(env.PORT, () => {
    logger.info(`BarberHub API running at http://localhost:${env.PORT}`);
    logger.info(`Swagger docs available at http://localhost:${env.PORT}/api/docs`);
  });
}

start();
