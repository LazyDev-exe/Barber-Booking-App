import { Request, Response } from 'express';
import { sendSuccess } from '../../utils/response';
import * as adminService from './admin.service';

export async function stats(_req: Request, res: Response) {
  const data = await adminService.getPlatformStats();
  sendSuccess(res, data);
}

export async function users(req: Request, res: Response) {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 30));
  const data = await adminService.listUsers(page, limit);
  sendSuccess(res, data);
}

export async function removeUser(req: Request, res: Response) {
  const result = await adminService.deleteUser(String(req.params.id), req.user!.id);
  sendSuccess(res, result);
}

export async function shops(req: Request, res: Response) {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 30));
  const data = await adminService.listAllShops(page, limit);
  sendSuccess(res, data);
}

export async function verifyShop(req: Request, res: Response) {
  const isVerified = req.body?.isVerified !== false;
  const shop = await adminService.verifyShop(String(req.params.id), isVerified);
  sendSuccess(res, { shop });
}

export async function setShopActive(req: Request, res: Response) {
  const isActive = req.body?.isActive !== false;
  const shop = await adminService.toggleShopActive(String(req.params.id), isActive);
  sendSuccess(res, { shop });
}

export async function removeShop(req: Request, res: Response) {
  const result = await adminService.deleteShop(String(req.params.id));
  sendSuccess(res, result);
}

export async function bookings(req: Request, res: Response) {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 30));
  const data = await adminService.listAllBookings(page, limit);
  sendSuccess(res, data);
}

export async function offers(_req: Request, res: Response) {
  const items = await adminService.listAllOffers();
  sendSuccess(res, { items });
}

export async function removeOffer(req: Request, res: Response) {
  const result = await adminService.deleteOffer(String(req.params.id));
  sendSuccess(res, result);
}
