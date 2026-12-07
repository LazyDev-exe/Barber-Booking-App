import bcrypt from 'bcryptjs';
import request from 'supertest';
import { app } from '../src/app';
import { env } from '../src/config/env';
import { BarberShopModel } from '../src/modules/barbers/barber.model';
import { BookingModel } from '../src/modules/bookings/booking.model';
import { ServiceModel } from '../src/modules/services/service.model';
import { UserModel } from '../src/modules/users/user.model';

describe('RBAC, Nearby Search & Vercel Cron Reminders', () => {
  it('blocks customers from barber and admin routes with 403', async () => {
    const cust = await request(app).post('/api/auth/register').send({
      name: 'Regular Customer',
      email: 'cust@rbac.test',
      password: 'Password123!',
      role: 'customer',
    });
    const token = cust.body.data.accessToken;

    const barberRouteRes = await request(app)
      .post('/api/shops')
      .set('Authorization', `Bearer ${token}`)
      .send({
        shopName: 'Unauthorized Shop',
        address: 'Karachi',
        lat: 24.8,
        lng: 67.0,
        phone: '+923001112233',
      });
    expect(barberRouteRes.status).toBe(403);

    const adminRouteRes = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${token}`);
    expect(adminRouteRes.status).toBe(403);
  });

  it('allows admin to verify shops and supports nearby $geoNear search', async () => {
    const passwordHash = await bcrypt.hash('Password123!', 8);
    const admin = await UserModel.create({
      name: 'Admin',
      email: 'admin@rbac.test',
      passwordHash,
      role: 'admin',
    });
    const loginRes = await request(app).post('/api/auth/login').send({
      email: admin.email,
      password: 'Password123!',
    });
    const adminToken = loginRes.body.data.accessToken;

    const shop = await BarberShopModel.create({
      ownerId: admin._id,
      shopName: 'Clifton Blades',
      address: 'Clifton Block 5, Karachi',
      location: { type: 'Point', coordinates: [67.0304, 24.8138] },
      phone: '+923001112233',
      isVerified: false,
    });

    const verifyRes = await request(app)
      .patch(`/api/admin/shops/${shop._id.toString()}/verify`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isVerified: true });
    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.data.shop.isVerified).toBe(true);

    const nearbyRes = await request(app)
      .get('/api/shops/nearby')
      .query({ lat: 24.814, lng: 67.031, radius: 5000 });
    expect(nearbyRes.status).toBe(200);
    expect(nearbyRes.body.data.items.length).toBe(1);
    expect(nearbyRes.body.data.items[0].shopName).toBe('Clifton Blades');
  });

  it('protects /api/cron/reminders with CRON_SECRET and dispatches due reminders once', async () => {
    const unauth = await request(app).get('/api/cron/reminders');
    expect(unauth.status).toBe(401);

    const user = await UserModel.create({
      name: 'Reminder User',
      email: 'remind@test.com',
      passwordHash: 'hash',
      role: 'customer',
    });
    const shop = await BarberShopModel.create({
      ownerId: user._id,
      shopName: 'Reminder Cuts',
      address: 'Karachi',
      location: { type: 'Point', coordinates: [67.03, 24.81] },
      phone: '+923001112233',
    });
    const svc = await ServiceModel.create({
      shopId: shop._id,
      name: 'Cut',
      price: 1000,
      durationMin: 30,
    });

    // Booking starting in 30 minutes (triggers 1h reminder)
    const startSoon = new Date(Date.now() + 30 * 60 * 1000);
    await BookingModel.create({
      customerId: user._id,
      customerName: user.name,
      customerEmail: user.email,
      customerPhone: '+923001112233',
      shopId: shop._id,
      serviceIds: [svc._id],
      startTime: startSoon,
      endTime: new Date(startSoon.getTime() + 30 * 60000),
      status: 'confirmed',
      totalPrice: 1000,
    });

    const firstRun = await request(app)
      .get('/api/cron/reminders')
      .set('Authorization', `Bearer ${env.CRON_SECRET}`);
    expect(firstRun.status).toBe(200);
    expect(firstRun.body.data.sent1h).toBe(1);

    // Second run must not duplicate reminder
    const secondRun = await request(app)
      .get('/api/cron/reminders')
      .set('Authorization', `Bearer ${env.CRON_SECRET}`);
    expect(secondRun.status).toBe(200);
    expect(secondRun.body.data.sent1h).toBe(0);
  });
});
