# BarberHub Backend API (Vercel Serverless + Express + TypeScript)

Production-grade REST API for BarberHub built with Node.js, Express, TypeScript, MongoDB/Mongoose (cached singleton), Zod, JWT httpOnly cookies, Stripe Checkout + webhooks, Resend email, Cloudinary, Upstash rate limiting, and Vercel Cron.

## Quick Setup (Under 5 Commands)

```bash
cd backend
npm install
cp .env.example .env      # Fill in TODO(user) values (MongoDB Atlas URI, JWT secrets, Stripe, Resend)
npm run seed              # Seeds 1 admin, 3 Karachi barber shops, 5 customers, bookings, reviews, offers
npm run dev               # Runs API at http://localhost:5000 and Swagger at http://localhost:5000/api/docs
```

## Scripts

- `npm run dev` — Run API locally with `tsx watch`
- `npm run typecheck` — TypeScript check (`tsc --noEmit`)
- `npm run build` — Compile to `dist/`
- `npm run seed` — Seed realistic Karachi, Pakistan demo data (demo password: `Password123!`)
- `npm test` — Run Jest + Supertest integration test suite (uses `mongodb-memory-server`)

## Vercel Serverless Deployment

- Entry point: `api/index.ts` (configured in `backend/vercel.json`)
- Cron job: `GET /api/cron/reminders` every 15 minutes (`*/15 * * * *`), authenticated via `CRON_SECRET`
- MongoDB connection is cached globally (`globalThis.__mongooseCache`) across serverless invocations
- Stripe webhook (`POST /api/payments/webhook`) uses `express.raw()` for signature verification
