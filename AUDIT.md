# Repository Audit — BarberHub (`Barber-Booking-App`) [v2 — Web + Vercel]

**Audit Date:** 2026-12-07  
**Repository:** `d:\Barber hub\Barber-Booking-App` (`https://github.com/LazyDev-exe/Barber-Booking-App`)  
**Git Branch:** `feature/backend-v2` (branched from `main` at `e7cd46c` — `main` kept untouched to protect the live Vercel site)  
**Runtime Detected:** Node.js `v22.17.0`, npm `10.9.2`

---

## 1. Stack Detected

| Layer | Detected Technology | Version | Notes |
|---|---|---|---|
| **Framework** | React + Vite (SPA, not Next.js) | React `19.2.7`, Vite `8.1.1` | JavaScript (`.jsx`/`.js`), ES Modules (`"type": "module"`) |
| **TypeScript** | Not configured yet | `@types/react` installed only | No `tsconfig.json` in root |
| **Styling** | Tailwind CSS v4 | `tailwindcss` `4.3.3`, `@tailwindcss/vite` `4.3.3` | Dark-only theme in `src/index.css`; unused `src/App.css` |
| **State Management** | Local React `useState` | React `19.2.7` | Monolithic state in `src/App.jsx` (700 lines, 25+ `useState` hooks) |
| **Routing** | None (state-based) | N/A | Uses `currentStep` state (`home`, `services`, `booking`, `confirmation`, `barber-auth`) |
| **Data Fetching** | Native `fetch` | Browser built-in | Inline `requestApi()` helper in `src/App.jsx` |
| **Existing Server** | Custom Node.js `http` server | `server.js` (560 lines) | Embeds Vite middleware in dev; serves `dist/` in prod — **not Vercel serverless-compatible** |
| **Database** | MongoDB + Mongoose | `mongoose` `9.11.2` | Only persists `ShopOwner` accounts; shops, services, slots, bookings are in-memory |
| **Auth** | JWT + bcryptjs + HttpOnly cookie | `jsonwebtoken` `9.0.3`, `bcryptjs` `3.0.3` | Barber owners only; no customer/admin roles, no refresh token |
| **Linter / Tests** | Oxlint `1.71.0` / None | — | `npm run lint` passes (0 errors/warnings); zero automated tests |

---

## 2. 3D Implementation Audit

**Status in current repo (`main` @ `e7cd46c`): NO 3D scene or 3D libraries found.**

- **Libraries checked (`package.json`):** Neither `three`, `@react-three/fiber`, `@react-three/drei`, `@splinetool/react-spline`, nor any WebGL/3D package is installed.
- **Files checked (`src/`, `public/`):** No `.glb`/`.gltf`/`.hdr`/`.spline` assets and no `<Canvas>` or WebGL code exist in the checked-out `main` branch.
- **Protected files:** None currently exist on `e7cd46c`.
- **Action needed from user (if applicable):** If the live Vercel deployment has a 3D scene on another branch, local folder, or unpushed commit, please push/share that branch so we can preserve and mark those files `PROTECTED`. Otherwise, in Phase 5 we will build the 3D hero scene + extensions cleanly from scratch with lazy loading, poster fallback, and `prefers-reduced-motion`.

---

## 3. Pages / Screens Found

| Screen / View | Location | Completeness |
|---|---|---|
| **Landing / Home** | `src/screens/LandingScreen.jsx` | Basic — hero + 3 hardcoded barber cards; no search/filter/map |
| **Barber Profile / Services** | `src/screens/BarberProfileScreen.jsx` | Basic — single-service selection only; no gallery, reviews, or working hours |
| **Slot Selection & Booking** | Inline in `src/App.jsx` (lines 562–633) | Incomplete — static slot buttons, no real duration calculation, no payment or promo code |
| **Reservation Modal** | `src/components/ReservationModal.jsx` | Basic — guest name/email/WhatsApp only |
| **Booking Confirmation** | Inline in `src/App.jsx` (lines 635–665) | Basic — text summary + email retry |
| **Barber Auth & Register** | `src/screens/BarberAuthScreen.jsx`, `src/components/BarberRegisterModal.jsx` | Incomplete — contrast bug on labels; barber-only |
| **Barber Dashboard** | `src/screens/BarberDashboardScreen.jsx` | Incomplete — in-memory only; no earnings/analytics or real working hours |
| **Account Settings Modal** | `src/components/AccountSettingsModal.jsx` | Partial — saves shop profile + password to MongoDB |
| **Missing Pages** | — | Customer Auth, Shop List + Map Toggle, My Bookings, Profile/Favorites/Notifications, Reviews, Checkout/Payment, Admin Panel |

---

## 4. Hardcoded / Mock Data

1. **`src/data/barbers.js`**: 3 hardcoded barbers (`Amir Khan`, `Liam Carter`, `Noah Brooks`) with fake ratings, locations, services, and static `availableSlots[]`.
2. **`src/App.jsx` (lines 54–74)**: Hardcoded initial `services`, `barberSchedules`, and `reservations` (`Ali Khan`, `Sara Ahmed`). All mutations are in-memory and lost on reload.
3. **`src/screens/LandingScreen.jsx` (lines 21–32)**: Hardcoded hero metrics (`3+`, `4.9★`, `Same day`).

---

## 5. Packages (`package.json`)

- **Current dependencies:** `bcryptjs`, `jsonwebtoken`, `mongoose`, `nodemailer`, `react` (`19.2.7`), `react-dom` (`19.2.7`) — all current.
- **DevDependencies:** `@tailwindcss/vite`, `tailwindcss` (`4.3.3`), `@vitejs/plugin-react`, `vite` (`8.1.1`), `oxlint` (`1.71.0`), `@types/react`, `@types/react-dom`.
- **Unused / missing:** No routing (`react-router-dom`), no form/validation (`react-hook-form`, `zod`), no query layer (`@tanstack/react-query`), no icons (`lucide-react`), no backend serverless deps (`express`, `stripe`, `resend`, `@upstash/ratelimit`, `cloudinary`).

---

## 6. Problems Found

### Security & Backend
1. **Not Vercel-serverless compatible:** `server.js` runs a long-lived `node:http` server; `vercel.json` rewrites everything to `/index.html`, meaning API routes in `server.js` **do not run on Vercel** at all.
2. **Broken login after password change (`server.js:231`):** `setBarberSession` omits `owner.tokenVersion`, so re-logging in after a password change issues `ver: 0` which immediately fails auth checks.
3. **Open email relay (`server.js:489`):** `POST /api/appointment-confirmation` has no authentication and no rate limiting.
4. **No persistence or concurrency control:** Shops, services, schedules, and bookings reset on reload; double-booking is unchecked at the DB level.
5. **No customer or admin roles:** Only `ShopOwner` exists.

### Frontend, UX, Accessibility & SEO
6. **No URL routing:** `useState` step navigation breaks Back/Forward, deep links, and refresh.
7. **Timezone bug (`BarberDashboardScreen.jsx:71`):** Uses UTC date (`toISOString().split('T')[0]`) while `App.jsx` uses local date, mismatching "Today's reservations" around midnight.
8. **Broken CTA (`App.jsx:514`):** "Explore barbers" jumps straight to `barbers[0]` instead of a shop list.
9. **Accessibility gaps:** Unreadable `text-slate-700` labels on dark background (`BarberAuthScreen.jsx:17,30`), missing focus traps/Escape key handlers on modals, inconsistent contrast on `BarberDashboardScreen.jsx` (`bg-white` slot cards with light emerald text).
10. **SEO & PWA gaps:** `index.html` has only `<title>BarberHub</title>` — no meta description, Open Graph tags, JSON-LD `LocalBusiness` structured data, `sitemap.xml`, `robots.txt`, or PWA `manifest.webmanifest`.
11. **Dead code:** Unused 414-line `src/App.css`, unused Vite starter assets (`src/assets/hero.png`, `react.svg`, `vite.svg`), leftover copy-paste instructions in `README.md` (lines 67–78).

---

## 7. Frontend Improvement List (Ranked by Impact)

1. **P0 — URL Routing + Typed API Layer + Full Backend Wiring:** Introduce React Router, TanStack Query / typed fetch client with httpOnly cookie auth + refresh, and remove all default mock data.
2. **P0 — Complete End-to-End Flows:** Customer Auth, Shop List + Nearby Map (Leaflet/OSM), Shop Detail (gallery, reviews, hours), Multi-service Booking + Dynamic Slots + Promo Codes + Stripe Checkout, My Bookings (cancel/review), Favorites, Barber Dashboard, Admin Panel.
3. **P1 — Design System, Dark/Light Mode & 360px Mobile-First Polish:** Unified charcoal/gold/copper tokens, skeleton loaders, empty/error states, `react-hook-form` + Zod validation, keyboard/contrast accessibility fixes, delete dead `App.css`.
4. **P1 — SEO & PWA:** Meta/OG tags, JSON-LD `LocalBusiness`, `manifest.webmanifest` + icons for mobile home-screen install.
5. **P2 — 3D Experience & Skiper-style Motion:** Lazy-loaded R3F `<Canvas>` hero + service icons + booking celebration + 3D tilt cards with poster fallbacks, `frameloop="demand"`, and `prefers-reduced-motion`.

---

## 8. Vercel Setup

- **`vercel.json`:** Currently contains only a single SPA catch-all rewrite: `/(.*) -> /index.html`.
- **Build command / output:** Standard Vite (`npm run build` → `dist/`).
- **Env vars currently referenced (`.env.example`):** `EMAIL_USER`, `EMAIL_APP_PASSWORD`, `EMAIL_FROM`, `MONGODB_URI`, `JWT_SECRET`.
- **Target v2 Vercel Setup:** Add serverless API entry (`api/index.ts` wrapping the Express app or dedicated serverless handlers), update `vercel.json` to route `/api/*` to the serverless function + add Vercel Cron entry for `/api/cron/reminders`, and configure all production/preview env vars in Vercel Dashboard.
