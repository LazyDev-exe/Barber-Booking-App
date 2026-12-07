import { z } from 'zod';

export const createServiceSchema = z.object({
  shopId: z.string().min(1),
  name: z.string().trim().min(2).max(120),
  category: z
    .enum(['haircut', 'beard', 'coloring', 'skincare', 'shave', 'facial', 'other'])
    .default('haircut'),
  price: z.number().min(0),
  durationMin: z.number().int().min(5).max(480),
  description: z.string().trim().max(400).optional(),
});

export const updateServiceSchema = createServiceSchema.omit({ shopId: true }).partial().extend({
  isActive: z.boolean().optional(),
});
