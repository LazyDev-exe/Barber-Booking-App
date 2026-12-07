import { Request, Response } from 'express';
import { sendSuccess } from '../../utils/response';
import * as reviewService from './review.service';

export async function create(req: Request, res: Response) {
  const review = await reviewService.createReview(req.user!.id, req.body);
  sendSuccess(res, { review }, 201);
}

export async function update(req: Request, res: Response) {
  const review = await reviewService.updateReview(String(req.params.id), req.user!.id, req.body);
  sendSuccess(res, { review });
}

export async function listByShop(req: Request, res: Response) {
  const items = await reviewService.listShopReviews(String(req.params.id));
  sendSuccess(res, { items });
}
