import { Request, Response } from 'express';
import { sendSuccess } from '../../utils/response';
import * as slotService from './slot.service';

export async function getSlots(req: Request, res: Response) {
  const result = await slotService.getAvailableSlots({
    shopId: String(req.params.id),
    date: req.query.date as string,
    serviceIds: req.query.serviceIds as string | undefined,
    staffId: req.query.staffId as string | undefined,
  });
  sendSuccess(res, result);
}
