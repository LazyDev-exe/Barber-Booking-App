import { Request, Response } from 'express';
import { sendSuccess } from '../../utils/response';
import * as notificationService from './notification.service';

export async function listMine(req: Request, res: Response) {
  const items = await notificationService.listUserNotifications(req.user!.id);
  sendSuccess(res, { items });
}

export async function markRead(req: Request, res: Response) {
  const notification = await notificationService.markNotificationRead(String(req.params.id), req.user!.id);
  sendSuccess(res, { notification });
}
