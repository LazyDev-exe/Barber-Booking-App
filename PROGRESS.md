# Build Progress (`PROGRESS.md`)

## Phase 1 — Repository Audit [v2 — Web + Vercel] (Completed — 2026-12-07)
- **Done:**
  - Created and switched to branch `feature/backend-v2` (leaving `main` untouched to protect the live Vercel site).
  - Audited stack, 3D scene status (none found on `main` @ `e7cd46c`), pages, mock data, packages, security/UX/accessibility/SEO issues, and `vercel.json` setup in `AUDIT.md`.
  - Logged v2 Vercel serverless architectural decisions in `DECISIONS.md`.
  - Verified `npm run lint` (0 errors) and `npm run build` (clean build).
- **Left:**
  - Phase 2: Build Vercel-serverless-compatible TypeScript backend (`/api/shops`, `/api/bookings`, `/api/payments/checkout` + webhook, `/api/cron/reminders`, cached MongoDB singleton, httpOnly cookie JWT auth, Resend emails, Upstash rate limiting, Karachi seed, Jest + Supertest tests, `API.md`).
  - Phase 3: Wire Vite React frontend to backend with React Router, TanStack Query / typed API client, auth flow, booking flow, nearby Leaflet map, and loading/empty/error states.
  - Phase 4: Design system, dark/light mode, 360px mobile-first polish, `react-hook-form` + Zod, SEO/JSON-LD, PWA manifest.
  - Phase 5: 3D experience + Tripo3D asset pipeline (`ASSET_PROMPTS.md`, `MODELS.md`) + free Skiper UI-inspired Motion components.
- **How to run (current state):**
  - `npm run lint`
  - `npm run build`

## Phase 2 — Vercel-Ready Serverless Backend (Completed — 2026-12-07)
- **Done:**
  - Built full TypeScript Express backend in `backend/` with Vercel Serverless entry (`backend/api/index.ts`) and Cron config (`backend/vercel.json` -> `/api/cron/reminders` every 15 min).
  - Implemented global cached Mongoose singleton (`backend/src/config/db.ts`) for serverless warm starts.
  - Implemented all v2 Section 2.6 APIs: Auth (httpOnly JWT access+refresh cookies + Bearer fallback), Users, Shops (`$geoNear` nearby search + pagination), Services, Slots (working hours - breaks - active bookings in `Asia/Karachi` -> UTC), Bookings (unique partial compound index + atomic `409 Conflict` double-booking guard), Stripe Checkout + raw-body Webhook, Reviews (auto-recomputing `ratingAvg`/`ratingCount`), Offers, Favorites, Notifications, Admin (stats/users/shops/verify), and Cron reminders (`CRON_SECRET`).
  - Added Resend email service with automatic fallback to your existing Gmail SMTP credentials in `backend/.env`, plus Upstash Redis rate limiting with local fallback.
  - Updated `backend/.env` (gitignored) preserving existing Atlas/SMTP/JWT settings and adding v2 variables + `TODO(user)` placeholders.
  - Added Swagger UI (`/api/docs`), `API.md`, `backend/README.md`, Karachi seed script (`npm run seed`), and 4 Jest + Supertest integration test suites (`4/4 suites`, `8/8 tests` passing).
- **Left:**
  - Whitelist current IP / `0.0.0.0/0` in MongoDB Atlas Network Access and run `npm run seed`.
  - Phase 3: Wire the Vite React frontend to the new backend API.
- **How to run:**
  - `cd backend && npm run typecheck && npm run build`
  - `cd backend && npm test`
  - `cd backend && npm run dev` (Swagger at `http://localhost:5000/api/docs`)

## Phase 3 — Connect Frontend to Backend (Completed — 2026-12-07)
- **Done:**
  - Added `react-router-dom`, `@tanstack/react-query`, `lucide-react`, and `leaflet` (OpenStreetMap).
  - Created centralized API client (`src/lib/api.js`) with `credentials: 'include'`, single-flight automatic `401` token refresh (`/api/auth/refresh`), and structured `ApiClientError` mapping.
  - Added `AuthProvider` + `ProtectedRoute` supporting `customer`, `barber`, and `admin` roles with persistent cookie sessions.
  - Replaced all default mock/hardcoded data paths with real API pages: `HomePage`, `ShopsPage` (search, service filter, browser geolocation Near Me + Leaflet `ShopMap` toggle, pagination), `ShopDetailPage` (multi-service selection, working hours, reviews, favorites), `BookingFlowPage` (live slot polling, promo code validation, `409` conflict recovery, Stripe Checkout), `BookingSuccessPage`, `MyBookingsPage` (cancel, pay, leave review), `AuthPage`, `ProfilePage` (profile edit, favorites, notifications), `BarberDashboardPage` (shop creation, services CRUD, reservation actions, earnings), and `AdminDashboardPage` (stats, shop verification, users).
  - Added skeleton shimmers, empty states, and error retry states (`src/components/States.jsx`), configured Vite `/api` proxy, added live Vercel URL (`https://barber-booking-app-fawn.vercel.app`) to `backend/.env` CORS/APP_URL, and removed dead `src/App.css`.
  - Verified `npm run lint` (0 errors) and `npm run build` (clean build in 4.65s).
- **Left:**
  - Phase 4: Design system tokens, dark + light mode toggle, 360px mobile polish, `react-hook-form` + Zod validation, SEO metadata / JSON-LD `LocalBusiness`, PWA manifest + icons, code-splitting.
  - Phase 5: 3D hero & interactive elements (R3F + Motion + free Skiper UI-inspired components + `ASSET_PROMPTS.md` + `MODELS.md`).
- **How to run:**
  - Terminal 1: `cd backend && npm run dev`
  - Terminal 2: `npm run dev` (opens `http://localhost:5173`, proxying `/api` to `http://localhost:5000`)

## Phase 4 — Frontend Improvement: Design System, Dark/Light Mode, SEO & PWA (Completed — 2026-12-07)
- **Done:**
  - Added semantic charcoal/gold/copper design tokens and full Light + Dark mode support in `src/index.css` with `ThemeProvider` (`src/context/ThemeContext.jsx`, `src/hooks/useTheme.js`) and header toggle in `Layout.jsx`.
  - Added `ErrorBoundary`, `:focus-visible` keyboard rings, and global `prefers-reduced-motion` support.
  - Added route-level code splitting (`React.lazy` + `<Suspense>`) in `src/App.jsx`, cutting initial main JS bundle from 506 kB to 292 kB (92 kB gzip) and isolating Leaflet in `ShopsPage`.
  - Split `useAuth` into `src/hooks/useAuth.js`, achieving **0 warnings and 0 errors** in Oxlint.
  - Added SEO & Open Graph tags in `index.html`, dynamic `SeoHead` with `BarberShop` (`LocalBusiness`) JSON-LD on shop pages, `public/manifest.webmanifest` (PWA home-screen install), `public/robots.txt`, `public/sitemap.xml`, and i18n-ready English/Urdu dictionary (`src/lib/i18n.js`).
- **Left:**
  - Phase 5: 3D-style frontend experience (lazy-loaded React Three Fiber `<Canvas>` hero + service category 3D icons + booking celebration + 3D tilt shop cards + `ASSET_PROMPTS.md` + `MODELS.md` + root `README.md` cleanup).
- **How to run:**
  - `npm run lint` (0 warnings, 0 errors)
  - `npm run build` (clean code-split build)

## Phase 5 — 3D Style & Asset Pipeline (Completed — 2026-12-07)
- **Done:**
  - Installed `three`, `@react-three/fiber`, `@react-three/drei`, and `motion`.
  - Built lazy-loaded `Hero3DScene.jsx` (R3F `<Canvas dpr={[1, 1.5]}>`, luxury obsidian/gold/chrome procedural barber centerpiece, mouse-parallax tilt, `IntersectionObserver` offscreen pause, WebGL + `prefers-reduced-motion` fallback to `Hero3DPoster.jsx`).
  - Added Skiper UI-inspired `TiltCard.jsx` (Motion + 3D perspective tilt), `Service3DBadge.jsx` (rotating 3D category badges on `ShopDetailPage`), and Motion celebration burst on `BookingSuccessPage.jsx`.
  - Created `ASSET_PROMPTS.md` (Tripo Studio prompts + `gltf-transform` Draco/WebP optimization command), `MODELS.md` (inventory & performance budgets), and cleaned up root `README.md`.
  - Verified `npm run lint` (0 warnings, 0 errors) and `npm run build` (main bundle 216.88 kB / 67.81 kB gzip; `Hero3DScene` cleanly lazy-loaded in separate async chunk).
- **Next (User Deployment Steps):**
  - Whitelist IP / `0.0.0.0/0` in MongoDB Atlas → run `npm --prefix backend run seed`.
  - Push branch `feature/backend-v2` to GitHub, verify Vercel Preview Deployment + env vars, then merge to `main`.
