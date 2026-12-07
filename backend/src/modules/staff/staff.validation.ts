import { z } from 'zod';

export const createStaffSchema = z.object({
  shopId: z.string().min(1),
  name: z.string().trim().min(2).max(120),
  specialty: z.string().trim().min(2).max(160),
  experienceYears: z.coerce.number().int().min(0).max(60).default(2),
  bio: z.string().trim().max(400).optional(),
  phone: z.string().trim().max(30).optional(),
  avatarUrl: z.string().trim().max(2000000).optional(),
});

export const updateStaffSchema = createStaffSchema
  .omit({ shopId: true })
  .partial()
  .extend({ isActive: z.boolean().optional() });
