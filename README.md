# BarberHub — Barbershop Booking SaaS Platform

A full-stack, Vercel-serverless-ready barbershop booking platform where barbershop owners register and manage their entire studio, employees, gallery photos, services, and schedules — and customers book their preferred barber in real time with **zero sign-up required**.

**Live Site:** https://barber-booking-app-fawn.vercel.app/

---

## Key Features

### For Customers (No Sign-In Required)
- **Instant Guest Booking:** Pick a studio, choose a specific barber on the team (or *Any Available Barber*), select one or more services, pick a date & live time slot, enter Name + Email + WhatsApp, and confirm in seconds.
- **Real-Time Location & Map:** "Near Me" browser geolocation search (`$geoNear` sorted by distance) with an interactive Leaflet / OpenStreetMap toggle.
- **Double-Booking Protection:** Database-level unique compound index on `(shopId, staffId, startTime)` guarantees zero overlapping appointments for any barber.
- **Promo Codes & Optional Online Payment:** Apply shop or platform-wide promo codes and optionally pay via Stripe Checkout.
- **Dark & Light Mode + PWA:** Responsive mobile-first UI with theme toggle and home-screen installable PWA manifest.

### For Barbershop Owners (`/auth` → `/barber/dashboard`)
- **Barber-Only Portal:** Dedicated shop owner registration and sign-in (JWT in HttpOnly cookies + Bearer fallback).
- **Employee / Team Management:** Add, pause/activate, and remove multiple barbers working under one shop (`POST/PATCH/DELETE /api/staff`).
- **Shop Photo Gallery:** Upload shop photos directly from device (auto-compressed) or add image URLs (up to 12 photos).
- **Services & Weekly Hours:** Full CRUD for services/pricing/durations and per-day open/close working hours.
- **Appointments & WhatsApp:** Confirm, complete, or decline bookings and send 1-click WhatsApp confirmations directly to clients.

### Hidden Super Admin Console
- Completely hidden from public navigation and accessible only via the private operations route (`/platform-ops-admin`).
- Full platform governance: verify/unverify or suspend/delete shops, view/override all platform bookings, manage accounts, and create/delete global promo offers.

---

## Tech Stack

- **Frontend:** React 19, Vite 8, Tailwind CSS v4, React Router, TanStack Query, Leaflet (OpenStreetMap), Lucide Icons, Motion
- **Backend (`backend/`):** Node.js, Express, TypeScript, MongoDB Atlas + Mongoose (cached serverless singleton), Zod, JWT (`httpOnly` cookies + refresh), Stripe Checkout + raw-body Webhooks, Resend (+ Gmail SMTP fallback), Upstash Redis Rate Limiting, Vercel Cron (`/api/cron/reminders`), Swagger UI (`/api/docs`)
- **Testing & Linting:** Jest + Supertest + `mongodb-memory-server` (backend), Oxlint (frontend)

---

## Quick Start (Local Development)

```bash
# 1. Install frontend & backend dependencies
npm install
npm --prefix backend install

# 2. Configure backend/.env (copy from backend/.env.example and set MONGODB_URI + secrets)
cp backend/.env.example backend/.env

# 3. (Optional) Seed sample Karachi shops, barbers, services, bookings & promo codes
npm --prefix backend run seed

# 4. Run BOTH backend (:5000) and frontend (:5173) with one command
npm run dev
```

- **Frontend:** `http://localhost:5173`
- **Backend API:** `http://localhost:5000`
- **Swagger API Docs:** `http://localhost:5000/api/docs`

> **Note:** Make sure your current IP (or `0.0.0.0/0` for Vercel serverless) is whitelisted in **MongoDB Atlas → Network Access**.

---

## Scripts

### Root (`Barber-Booking-App/`)
- `npm run dev` — Starts both backend (`:5000`) and Vite frontend (`:5173`) together
- `npm run dev:web` — Starts Vite frontend only
- `npm run dev:api` — Starts backend API only
- `npm run lint` — Runs Oxlint
- `npm run build` — Production Vite build (`dist/`)

### Backend (`backend/`)
- `npm run dev` — Run API locally with `tsx watch`
- `npm run typecheck` — TypeScript check (`tsc --noEmit`)
- `npm run build` — Compile TypeScript to `dist/`
- `npm test` — Run Jest + Supertest integration test suite
- `npm run seed` — Seed Karachi demo shops, employee barbers, services, bookings, and offers
- `npm run ensure-admin` — Safely ensure the Super Admin account exists without wiping data

---

## Project Structure

```text
Barber-Booking-App/
├── src/
│   ├── components/         # Layout, ShopMap, States, ErrorBoundary, SeoHead, ProtectedRoute
│   ├── context/            # AuthContext, ThemeContext
│   ├── hooks/              # useAuth, useTheme
│   ├── lib/                # Centralized API client (api.js), i18n dictionary
│   └── pages/              # Home, Shops, ShopDetail, BookingFlow, BookingSuccess,
│                           # Auth (Barbers), BarberDashboard, AdminDashboard (Hidden)
├── backend/
│   ├── api/index.ts        # Vercel Serverless Function entry point
│   ├── vercel.json         # Serverless rewrites + Cron (/api/cron/reminders)
│   ├── src/
│   │   ├── config/         # env, cached db singleton, email, stripe, cloudinary, swagger
│   │   ├── middlewares/    # auth, role, validate, error, rateLimit
│   │   ├── modules/        # auth, users, barbers, staff, services, slots, bookings,
│   │   │                   # payments, reviews, offers, favorites, notifications, admin, cron
│   │   └── seed/           # seed.ts, ensureAdmin.ts
│   └── tests/              # Jest + Supertest integration tests
├── scripts/dev.mjs         # Unified local dev launcher (API + Web)
└── public/                 # PWA manifest, robots.txt, sitemap.xml, favicon
```

---

## Documentation
- [API.md](./API.md) — Complete REST API reference (also live at `/api/docs`)
- [backend/README.md](./backend/README.md) — Backend architecture & serverless notes
- [AUDIT.md](./AUDIT.md) — Repository audit
- [DECISIONS.md](./DECISIONS.md) — Architecture & engineering decisions
- [PROGRESS.md](./PROGRESS.md) — Build progress log
