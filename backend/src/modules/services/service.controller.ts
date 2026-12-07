import { Request, Response } from 'express';
import { sendSuccess } from '../../utils/response';
import * as serviceService from './service.service';

export async function listByShop(req: Request, res: Response) {
  const items = await serviceService.listShopServices(String(req.params.id));
  sendSuccess(res, { items });
}

export async function create(req: Request, res: Response) {
  const service = await serviceService.createService(req.user!.id, req.user!.role, req.body);
  sendSuccess(res, { service }, 201);
}

export async function update(req: Request, res: Response) {
  const service = await serviceService.updateService(
    String(req.params.id),
    req.user!.id,
    req.user!.role,
    req.body,
  );
  sendSuccess(res, { service });
}

export async function remove(req: Request, res: Response) {
  const result = await serviceService.deleteService(String(req.params.id), req.user!.id, req.user!.role);
  sendSuccess(res, result);
}
