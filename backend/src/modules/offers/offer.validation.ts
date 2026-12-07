import { z } from 'zod';

export const validateOfferSchema = z.object({
  code: z.string().trim().min(2).max(40),
  shopId: z.string().min(1),
  subtotal: z.number().min(0),
});

export const createOfferSchema = z.object({
  shopId: z.string().nullable().optional(),
  code: z.string().trim().min(2).max(40),
  type: z.enum(['percent', 'flat']),
  value: z.number().positive(),
  validFrom: z.coerce.date(),
  validTo: z.coerce.date(),
  usageLimit: z.number().int().min(1).default(100),
});
