import { ApiError } from '../../utils/ApiError';
import { OfferModel } from './offer.model';

export async function validateOffer(input: {
  code: string;
  shopId: string;
  subtotal: number;
}) {
  const offer = await OfferModel.findOne({
    code: input.code.trim().toUpperCase(),
    isActive: true,
  });

  if (!offer) {
    throw new ApiError(404, 'OFFER_NOT_FOUND', 'Promo code is invalid or inactive.');
  }

  if (offer.shopId && offer.shopId.toString() !== input.shopId) {
    throw new ApiError(400, 'OFFER_SHOP_MISMATCH', 'This promo code is not valid for the selected shop.');
  }

  const now = new Date();
  if (now < offer.validFrom || now > offer.validTo) {
    throw new ApiError(400, 'OFFER_EXPIRED', 'This promo code has expired or is not active yet.');
  }

  if (offer.usedCount >= offer.usageLimit) {
    throw new ApiError(400, 'OFFER_LIMIT_REACHED', 'This promo code has reached its usage limit.');
  }

  const discount =
    offer.type === 'percent'
      ? Math.round((input.subtotal * Math.min(offer.value, 100)) / 100)
      : Math.min(offer.value, input.subtotal);

  return {
    offer: {
      id: offer._id.toString(),
      code: offer.code,
      type: offer.type,
      value: offer.value,
    },
    discountApplied: discount,
    finalPrice: Math.max(0, input.subtotal - discount),
  };
}

export async function listActiveOffers(shopId?: string) {
  const now = new Date();
  const filter: Record<string, unknown> = {
    isActive: true,
    validFrom: { $lte: now },
    validTo: { $gte: now },
  };
  if (shopId) {
    filter.$or = [{ shopId: null }, { shopId }];
  }
  return OfferModel.find(filter).sort({ createdAt: -1 }).lean();
}

export async function createOffer(input: {
  shopId?: string | null;
  code: string;
  type: 'percent' | 'flat';
  value: number;
  validFrom: Date;
  validTo: Date;
  usageLimit: number;
}) {
  const offer = await OfferModel.create({
    ...input,
    code: input.code.trim().toUpperCase(),
    shopId: input.shopId || null,
  });
  return offer.toObject();
}
