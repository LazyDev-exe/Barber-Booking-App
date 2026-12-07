# BarberHub API Reference (`API.md`)

Interactive OpenAPI/Swagger UI is also served live at `GET /api/docs`.

## Response Envelope

Every endpoint returns a consistent JSON structure:

```json
{
  "success": true,
  "data": { },
  "error": null
}
```

On error:

```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "SLOT_CONFLICT",
    "message": "This time slot is already booked."
  }
}
```

## Authentication

- JWT access (`15m`) and refresh (`7d`) tokens are set in **HttpOnly, SameSite=Lax, Secure (prod)** cookies (`bh_access_token`, `bh_refresh_token`) on login/register/refresh.
- Clients may also pass `Authorization: Bearer <accessToken>`.
- Roles: `customer`, `barber`, `admin`.

## Endpoints

### System
- `GET /api/health` — Health check
- `GET /api/docs` — Swagger UI

### Auth
- `POST /api/auth/register` — Register (`customer` or `barber`)
- `POST /api/auth/login` — Login & set cookies
- `POST /api/auth/refresh` — Refresh access token (cookie or body `refreshToken`)
- `POST /api/auth/logout` — Revoke tokens & clear cookies
- `GET /api/auth/me` — Current authenticated user

### Users
- `PATCH /api/users/me` — Update profile (`name`, `phone`, `avatarUrl`)
- `POST /api/users/fcm-token` — Register push token

### Shops (aliased at `/api/barbers`)
- `GET /api/shops?q=&service=&verified=&page=&limit=` — Filter & paginate active shops
- `GET /api/shops/nearby?lat=&lng=&radius=&q=&service=&page=&limit=` — GeoJSON `$geoNear` search sorted by distance
- `GET /api/shops/mine` — Barber's own shops (`barber`/`admin`)
- `GET /api/shops/:id` — Shop details + active services
- `POST /api/shops` — Create shop (`barber`/`admin`)
- `PATCH /api/shops/:id` — Update shop details / working hours (`owner`/`admin`)
- `GET /api/shops/:id/services` — List shop services
- `GET /api/shops/:id/slots?date=YYYY-MM-DD&serviceIds=a,b` — Dynamic available slots in shop timezone (stored in UTC)
- `GET /api/shops/:id/reviews` — List shop reviews

### Services
- `POST /api/services` — Create service (`barber`/`admin`)
- `PATCH /api/services/:id` — Update service (`barber`/`admin`)
- `DELETE /api/services/:id` — Soft-delete service (`barber`/`admin`)

### Bookings
- `POST /api/bookings` — Create booking (enforces unique compound index on active `(shopId, startTime)` → `409 Conflict` on double-booking)
- `GET /api/bookings/me` — Customer's bookings
- `GET /api/bookings/shop` — Shop owner's bookings (`barber`/`admin`)
- `PATCH /api/bookings/:id/cancel` — Cancel booking (enforces `BOOKING_CANCEL_MIN_HOURS` for customers; triggers Stripe refund if paid)
- `PATCH /api/bookings/:id/confirm` — Confirm pending booking (`barber`/`admin`)
- `PATCH /api/bookings/:id/complete` — Mark booking completed (`barber`/`admin`)

### Payments (Stripe)
- `POST /api/payments/checkout` — Create Stripe Checkout Session for a booking
- `POST /api/payments/webhook` — Raw-body Stripe webhook (`checkout.session.completed` marks booking `paid`)

### Reviews
- `POST /api/reviews` — Review a completed booking (auto-recomputes `ratingAvg` & `ratingCount`)
- `PATCH /api/reviews/:id` — Edit own review (auto-recomputes rating)

### Offers
- `GET /api/offers?shopId=` — List active promo offers
- `POST /api/offers/validate` — Validate promo code & compute discount
- `POST /api/offers` — Create promo offer (`barber`/`admin`)

### Favorites
- `GET /api/favorites` — List user's favorite shops
- `POST /api/favorites/:shopId` — Add favorite
- `DELETE /api/favorites/:shopId` — Remove favorite

### Notifications
- `GET /api/notifications` — List user notifications
- `PATCH /api/notifications/:id/read` — Mark notification read

### Admin (`admin` role required)
- `GET /api/admin/stats` — Platform metrics
- `GET /api/admin/users` — Paginated user list
- `GET /api/admin/shops` — All shops with owner details
- `PATCH /api/admin/shops/:id/verify` — Verify or unverify a shop

### Vercel Cron
- `GET /api/cron/reminders` — Protected by `Authorization: Bearer <CRON_SECRET>` or `x-cron-secret`; dispatches 24h and 1h reminders once per booking
