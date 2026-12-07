import { Request, Response } from 'express';
import { sendSuccess } from '../../utils/response';
import * as offerService from './offer.service';

export async function validateCode(req: Request, res: Response) {
  const result = await offerService.validateOffer(req.body);
  sendSuccess(res, result);
}

export async function list(req: Request, res: Response) {
  const shopId = typeof req.query.shopId === 'string' ? req.query.shopId : undefined;
  const items = await offerService.listActiveOffers(shopId);
  sendSuccess(res, { items });
}

export async function create(req: Request, res: Response) {
  const offer = await offerService.createOffer(req.body);
  sendSuccess(res, { offer }, 201);
}
