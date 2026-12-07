import { z } from 'zod';

export const createBookingSchema = z.object({
  shopId: z.string().min(1),
  staffId: z.string().min(1).nullable().optional(),
  serviceIds: z.array(z.string().min(1)).min(1),
  startTime: z.string().datetime({ offset: true }),
  offerCode: z.string().trim().max(40).optional(),
  // Guest customer details (required when not signed in; optional if signed in)
  customerName: z.string().trim().min(2).max(120).optional(),
  customerEmail: z.string().trim().email().max(254).optional(),
  customerPhone: z.string().trim().min(7).max(30).optional(),
});

export const cancelBookingSchema = z.object({
  reason: z.string().trim().max(300).optional(),
});
