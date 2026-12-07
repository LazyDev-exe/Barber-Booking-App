import { Request, Response } from 'express';
import { sendSuccess } from '../../utils/response';
import * as staffService from './staff.service';

export async function listByShop(req: Request, res: Response) {
  const includeInactive = req.query.all === 'true';
  const items = await staffService.listShopStaff(String(req.params.id), includeInactive);
  sendSuccess(res, { items });
}

export async function create(req: Request, res: Response) {
  const staff = await staffService.createStaff(req.user!.id, req.user!.role, req.body);
  sendSuccess(res, { staff }, 201);
}

export async function update(req: Request, res: Response) {
  const staff = await staffService.updateStaff(
    String(req.params.id),
    req.user!.id,
    req.user!.role,
    req.body,
  );
  sendSuccess(res, { staff });
}

export async function remove(req: Request, res: Response) {
  const result = await staffService.deleteStaff(
    String(req.params.id),
    req.user!.id,
    req.user!.role,
  );
  sendSuccess(res, result);
}
