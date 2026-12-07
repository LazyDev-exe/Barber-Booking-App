import { Request, Response } from 'express';
import { env } from '../../config/env';
import { ApiError } from '../../utils/ApiError';
import { sendSuccess } from '../../utils/response';
import { processUpcomingReminders } from './cron.service';

export async function runReminders(req: Request, res: Response) {
  const authHeader = req.headers.authorization;
  const bearerSecret = authHeader?.startsWith('Bearer ')
    ? authHeader.slice('Bearer '.length).trim()
    : undefined;
  const headerSecret = req.headers['x-cron-secret'] as string | undefined;
  const providedSecret = bearerSecret || headerSecret;

  if (!providedSecret || providedSecret !== env.CRON_SECRET) {
    throw new ApiError(401, 'INVALID_CRON_SECRET', 'Unauthorized cron invocation.');
  }

  const result = await processUpcomingReminders();
  sendSuccess(res, result);
}
