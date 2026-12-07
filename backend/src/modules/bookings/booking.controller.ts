import { Request, Response } from 'express';
import { sendSuccess } from '../../utils/response';
import * as bookingService from './booking.service';

export async function create(req: Request, res: Response) {
  const booking = await bookingService.createBooking(req.user?.id ?? null, req.body);
  sendSuccess(res, { booking }, 201);
}

export async function listMine(req: Request, res: Response) {
  const items = await bookingService.listMyBookings(req.user!.id);
  sendSuccess(res, { items });
}

export async function listForShop(req: Request, res: Response) {
  const shopId = typeof req.query.shopId === 'string' ? req.query.shopId : undefined;
  const items = await bookingService.listShopBookings(req.user!.id, req.user!.role, shopId);
  sendSuccess(res, { items });
}

export async function cancel(req: Request, res: Response) {
  const booking = await bookingService.cancelBooking(
    String(req.params.id),
    req.user!.id,
    req.user!.role,
    req.body?.reason,
  );
  sendSuccess(res, { booking });
}

export async function confirm(req: Request, res: Response) {
  const booking = await bookingService.confirmBooking(
    String(req.params.id),
    req.user!.id,
    req.user!.role,
  );
  sendSuccess(res, { booking });
}

export async function complete(req: Request, res: Response) {
  const booking = await bookingService.completeBooking(
    String(req.params.id),
    req.user!.id,
    req.user!.role,
  );
  sendSuccess(res, { booking });
}
