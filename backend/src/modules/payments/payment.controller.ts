import { Request, Response } from 'express';
import { sendSuccess } from '../../utils/response';
import * as paymentService from './payment.service';

export async function checkout(req: Request, res: Response) {
  const result = await paymentService.createCheckoutSession(req.user?.id ?? null, req.body.bookingId);
  sendSuccess(res, result, 200);
}

export async function webhook(req: Request, res: Response) {
  const signature = req.headers['stripe-signature'] as string | undefined;
  const rawBody = Buffer.isBuffer(req.body)
    ? req.body
    : Buffer.from(typeof req.body === 'string' ? req.body : JSON.stringify(req.body ?? {}));

  const result = await paymentService.handleStripeWebhook(rawBody, signature);
  sendSuccess(res, result, 200);
}
