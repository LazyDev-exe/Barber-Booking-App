import { Request, Response } from 'express';
import { sendSuccess } from '../../utils/response';
import * as favoriteService from './favorite.service';

export async function add(req: Request, res: Response) {
  const favorite = await favoriteService.addFavorite(req.user!.id, String(req.params.shopId));
  sendSuccess(res, { favorite }, 201);
}

export async function remove(req: Request, res: Response) {
  const result = await favoriteService.removeFavorite(req.user!.id, String(req.params.shopId));
  sendSuccess(res, result);
}

export async function list(req: Request, res: Response) {
  const items = await favoriteService.listFavorites(req.user!.id);
  sendSuccess(res, { items });
}
