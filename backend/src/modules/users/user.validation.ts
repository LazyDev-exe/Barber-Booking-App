import { z } from 'zod';

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().max(30).optional(),
  avatarUrl: z.string().url().max(500).optional(),
});

export const fcmTokenSchema = z.object({
  token: z.string().trim().min(10).max(500),
});
