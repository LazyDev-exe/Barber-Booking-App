import { Request, Response } from 'express';
import { sendSuccess } from '../../utils/response';
import * as userService from './user.service';

export async function updateMe(req: Request, res: Response) {
  const user = await userService.updateUserProfile(req.user!.id, req.body);
  sendSuccess(res, { user });
}

export async function addFcmToken(req: Request, res: Response) {
  const result = await userService.registerFcmToken(req.user!.id, req.body.token);
  sendSuccess(res, result);
}
