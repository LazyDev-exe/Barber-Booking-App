import { Request, Response } from 'express';
import { sendSuccess } from '../../utils/response';
import * as barberService from './barber.service';

export async function list(req: Request, res: Response) {
  const result = await barberService.listBarbers(req.query as never);
  sendSuccess(res, result);
}

export async function nearby(req: Request, res: Response) {
  const result = await barberService.findNearbyBarbers(req.query as never);
  sendSuccess(res, result);
}

export async function getMine(req: Request, res: Response) {
  const shops = await barberService.getMyBarberShops(req.user!.id);
  sendSuccess(res, { items: shops });
}

export async function getById(req: Request, res: Response) {
  const shop = await barberService.getBarberById(String(req.params.id));
  sendSuccess(res, { shop });
}

export async function create(req: Request, res: Response) {
  const shop = await barberService.createBarberShop(req.user!.id, req.body);
  sendSuccess(res, { shop }, 201);
}

export async function update(req: Request, res: Response) {
  const shop = await barberService.updateBarberShop(
    String(req.params.id),
    req.user!.id,
    req.user!.role,
    req.body,
  );
  sendSuccess(res, { shop });
}
