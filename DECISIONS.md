# Architecture & Engineering Decisions (`DECISIONS.md`)

## D001 — Git Branch Protection (`feature/backend-v2`)
- **Date:** 2026-12-07
- **Decision:** All v2 work happens on branch `feature/backend-v2`. `main` remains untouched until the Section 8 acceptance checklist passes on a Vercel Preview Deployment.

## D002 — Backend Architecture for Vite + Vercel Serverless
- **Date:** 2026-12-07
- **Decision:** Because the existing frontend is a **Vite + React 19** SPA (not Next.js), build the backend as a clean TypeScript Express app in `backend/` with a **Vercel Serverless Function entry point** (and root `api/` / `vercel.json` routing) so it runs both locally (`npm run dev`) and natively as Vercel Serverless Functions with **zero** long-running processes.
- **Serverless adaptations (v2 Section 2.1):**
  - **No Socket.IO / persistent WebSockets** — live slot freshness uses short polling / refetch-on-focus on the frontend.
  - **No `node-cron`** — scheduled reminders (24h & 1h before) run via `GET /api/cron/reminders` protected by `CRON_SECRET`, triggered by Vercel Cron (`vercel.json`).
  - **Global cached Mongoose connection singleton** (`globalThis.__mongooseCache`) to prevent Atlas connection exhaustion across serverless cold/warm starts.
  - **Raw request body** preserved specifically for `POST /api/payments/webhook` (Stripe signature verification).
  - **Rate limiting:** Uses Upstash Redis (`@upstash/ratelimit`) when `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN` are set, with an automatic in-memory fallback for local dev/tests.

## D003 — Auth Strategy (HttpOnly Cookies + Bearer Support)
- **Date:** 2026-12-07
- **Decision:** Issue JWT access (`15m`) and refresh (`7d`) tokens in **HttpOnly, SameSite=Lax, Secure (in prod) cookies** AND return them in the JSON payload / accept `Authorization: Bearer` as fallback for API tools and Swagger.

## D004 — Email & Notifications (Resend)
- **Date:** 2026-12-07
- **Decision:** Use **Resend** (`RESEND_API_KEY`) for booking confirmation and 24h/1h reminder emails, with safe no-op logging when placeholder `TODO(user)` is present.

## D005 — Existing 3D Scene Status
- **Date:** 2026-12-07
- **Decision:** No 3D scene files exist in the local `main` branch (`e7cd46c`). Logged in `AUDIT.md` and flagged for the user in case a 3D scene exists on another branch/repo. If provided later, those files will be preserved verbatim and marked `PROTECTED`.
