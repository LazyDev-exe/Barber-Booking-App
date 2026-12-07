export const swaggerDocument = {
  openapi: '3.0.3',
  info: {
    title: 'BarberHub API',
    version: '2.0.0',
    description:
      'Production-grade Vercel-serverless-compatible API for BarberHub (Express + TypeScript + MongoDB + Stripe + Resend).',
  },
  servers: [{ url: '/api', description: 'API Base Path' }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      cookieAuth: { type: 'apiKey', in: 'cookie', name: 'bh_access_token' },
    },
  },
  paths: {
    '/health': {
      get: { summary: 'Health check', tags: ['System'], responses: { 200: { description: 'OK' } } },
    },
    '/auth/register': {
      post: { summary: 'Register customer or barber', tags: ['Auth'], responses: { 201: { description: 'Created' } } },
    },
    '/auth/login': {
      post: { summary: 'Login & set httpOnly JWT cookies', tags: ['Auth'], responses: { 200: { description: 'OK' } } },
    },
    '/auth/refresh': {
      post: { summary: 'Refresh access token', tags: ['Auth'], responses: { 200: { description: 'OK' } } },
    },
    '/auth/logout': {
      post: { summary: 'Logout & revoke tokens', tags: ['Auth'], security: [{ cookieAuth: [] }, { bearerAuth: [] }], responses: { 200: { description: 'OK' } } },
    },
    '/auth/me': {
      get: { summary: 'Get current user', tags: ['Auth'], security: [{ cookieAuth: [] }, { bearerAuth: [] }], responses: { 200: { description: 'OK' } } },
    },
    '/shops': {
      get: { summary: 'List shops with filters & pagination', tags: ['Shops'], responses: { 200: { description: 'OK' } } },
      post: { summary: 'Create shop (barber)', tags: ['Shops'], security: [{ cookieAuth: [] }, { bearerAuth: [] }], responses: { 201: { description: 'Created' } } },
    },
    '/shops/nearby': {
      get: { summary: 'Geo-search nearby shops ($geoNear)', tags: ['Shops'], responses: { 200: { description: 'OK' } } },
    },
    '/shops/{id}': {
      get: { summary: 'Get shop details & services', tags: ['Shops'], responses: { 200: { description: 'OK' } } },
      patch: { summary: 'Update shop (owner/admin)', tags: ['Shops'], security: [{ cookieAuth: [] }, { bearerAuth: [] }], responses: { 200: { description: 'OK' } } },
    },
    '/shops/{id}/services': {
      get: { summary: 'List shop services', tags: ['Services'], responses: { 200: { description: 'OK' } } },
    },
    '/shops/{id}/slots': {
      get: { summary: 'Compute available slots for date & services', tags: ['Slots'], responses: { 200: { description: 'OK' } } },
    },
    '/shops/{id}/reviews': {
      get: { summary: 'List shop reviews', tags: ['Reviews'], responses: { 200: { description: 'OK' } } },
    },
    '/services': {
      post: { summary: 'Create service (barber)', tags: ['Services'], security: [{ cookieAuth: [] }, { bearerAuth: [] }], responses: { 201: { description: 'Created' } } },
    },
    '/services/{id}': {
      patch: { summary: 'Update service (barber)', tags: ['Services'], security: [{ cookieAuth: [] }, { bearerAuth: [] }], responses: { 200: { description: 'OK' } } },
      delete: { summary: 'Deactivate service (barber)', tags: ['Services'], security: [{ cookieAuth: [] }, { bearerAuth: [] }], responses: { 200: { description: 'OK' } } },
    },
    '/bookings': {
      post: { summary: 'Create booking (atomic conflict protection)', tags: ['Bookings'], security: [{ cookieAuth: [] }, { bearerAuth: [] }], responses: { 201: { description: 'Created' }, 409: { description: 'Slot conflict' } } },
    },
    '/bookings/me': {
      get: { summary: 'List customer bookings', tags: ['Bookings'], security: [{ cookieAuth: [] }, { bearerAuth: [] }], responses: { 200: { description: 'OK' } } },
    },
    '/bookings/shop': {
      get: { summary: 'List barber shop bookings', tags: ['Bookings'], security: [{ cookieAuth: [] }, { bearerAuth: [] }], responses: { 200: { description: 'OK' } } },
    },
    '/bookings/{id}/cancel': {
      patch: { summary: 'Cancel booking', tags: ['Bookings'], security: [{ cookieAuth: [] }, { bearerAuth: [] }], responses: { 200: { description: 'OK' } } },
    },
    '/bookings/{id}/confirm': {
      patch: { summary: 'Confirm booking (barber)', tags: ['Bookings'], security: [{ cookieAuth: [] }, { bearerAuth: [] }], responses: { 200: { description: 'OK' } } },
    },
    '/bookings/{id}/complete': {
      patch: { summary: 'Complete booking (barber)', tags: ['Bookings'], security: [{ cookieAuth: [] }, { bearerAuth: [] }], responses: { 200: { description: 'OK' } } },
    },
    '/payments/checkout': {
      post: { summary: 'Create Stripe Checkout session', tags: ['Payments'], security: [{ cookieAuth: [] }, { bearerAuth: [] }], responses: { 200: { description: 'OK' } } },
    },
    '/payments/webhook': {
      post: { summary: 'Stripe webhook (raw body)', tags: ['Payments'], responses: { 200: { description: 'OK' } } },
    },
    '/reviews': {
      post: { summary: 'Create review for completed booking', tags: ['Reviews'], security: [{ cookieAuth: [] }, { bearerAuth: [] }], responses: { 201: { description: 'Created' } } },
    },
    '/offers/validate': {
      post: { summary: 'Validate promo code', tags: ['Offers'], responses: { 200: { description: 'OK' } } },
    },
    '/favorites': {
      get: { summary: 'List favorite shops', tags: ['Favorites'], security: [{ cookieAuth: [] }, { bearerAuth: [] }], responses: { 200: { description: 'OK' } } },
    },
    '/favorites/{shopId}': {
      post: { summary: 'Add favorite shop', tags: ['Favorites'], security: [{ cookieAuth: [] }, { bearerAuth: [] }], responses: { 201: { description: 'Created' } } },
      delete: { summary: 'Remove favorite shop', tags: ['Favorites'], security: [{ cookieAuth: [] }, { bearerAuth: [] }], responses: { 200: { description: 'OK' } } },
    },
    '/notifications': {
      get: { summary: 'List notifications', tags: ['Notifications'], security: [{ cookieAuth: [] }, { bearerAuth: [] }], responses: { 200: { description: 'OK' } } },
    },
    '/admin/stats': {
      get: { summary: 'Platform stats (admin)', tags: ['Admin'], security: [{ cookieAuth: [] }, { bearerAuth: [] }], responses: { 200: { description: 'OK' } } },
    },
    '/admin/users': {
      get: { summary: 'List users (admin)', tags: ['Admin'], security: [{ cookieAuth: [] }, { bearerAuth: [] }], responses: { 200: { description: 'OK' } } },
    },
    '/admin/shops': {
      get: { summary: 'List all shops (admin)', tags: ['Admin'], security: [{ cookieAuth: [] }, { bearerAuth: [] }], responses: { 200: { description: 'OK' } } },
    },
    '/admin/shops/{id}/verify': {
      patch: { summary: 'Verify/unverify shop (admin)', tags: ['Admin'], security: [{ cookieAuth: [] }, { bearerAuth: [] }], responses: { 200: { description: 'OK' } } },
    },
    '/cron/reminders': {
      get: { summary: 'Vercel Cron: dispatch 24h & 1h booking reminders', tags: ['Cron'], responses: { 200: { description: 'OK' }, 401: { description: 'Unauthorized' } } },
    },
  },
};
