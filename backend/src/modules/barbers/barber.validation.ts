import { z } from 'zod';

const timeRegex = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

const workingHourSchema = z.object({
  dayOfWeek: z.number().int().min(0).max(6),
  isOpen: z.boolean().default(true),
  open: z.string().regex(timeRegex, 'Use HH:MM 24h format'),
  close: z.string().regex(timeRegex, 'Use HH:MM 24h format'),
  breaks: z
    .array(
      z.object({
        start: z.string().regex(timeRegex, 'Use HH:MM 24h format'),
        end: z.string().regex(timeRegex, 'Use HH:MM 24h format'),
      }),
    )
    .default([]),
});

export const createBarberShopSchema = z.object({
  shopName: z.string().trim().min(2).max(140),
  description: z.string().trim().max(1000).optional(),
  address: z.string().trim().min(4).max(300),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  phone: z.string().trim().min(6).max(30),
  timezone: z.string().trim().min(3).max(60).optional(),
  workingHours: z.array(workingHourSchema).optional(),
  gallery: z.array(z.string().min(5).max(2000000)).max(12).optional(),
});

export const updateBarberShopSchema = createBarberShopSchema.partial();

export const listBarbersQuerySchema = z.object({
  q: z.string().trim().optional(),
  service: z.string().trim().optional(),
  verified: z.enum(['true', 'false']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

export const nearbyBarbersQuerySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  radius: z.coerce.number().min(100).max(100000).default(15000), // meters
  q: z.string().trim().optional(),
  service: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});
