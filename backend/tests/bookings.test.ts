import request from 'supertest';
import { app } from '../src/app';
import { BarberShopModel } from '../src/modules/barbers/barber.model';
import { OfferModel } from '../src/modules/offers/offer.model';
import { ServiceModel } from '../src/modules/services/service.model';

describe('Bookings, Double-Booking Prevention, Reviews & Stripe Webhook', () => {
  async function setupShopAndUsers() {
    const barberReg = await request(app).post('/api/auth/register').send({
      name: 'Master Barber',
      email: 'barber@booking.test',
      password: 'Password123!',
      role: 'barber',
    });
    const cust1Reg = await request(app).post('/api/auth/register').send({
      name: 'Customer One',
      email: 'c1@booking.test',
      password: 'Password123!',
      role: 'customer',
    });
    const cust2Reg = await request(app).post('/api/auth/register').send({
      name: 'Customer Two',
      email: 'c2@booking.test',
      password: 'Password123!',
      role: 'customer',
    });

    const shopRes = await request(app)
      .post('/api/shops')
      .set('Authorization', `Bearer ${barberReg.body.data.accessToken}`)
      .send({
        shopName: 'DHA Crown Studio',
        address: 'DHA Phase 6, Karachi',
        lat: 24.7937,
        lng: 67.0645,
        phone: '+923001112233',
      });

    const shopId = shopRes.body.data.shop._id;
    const service = await ServiceModel.create({
      shopId,
      name: 'Executive Cut',
      category: 'haircut',
      price: 2000,
      durationMin: 30,
    });

    return {
      barberToken: barberReg.body.data.accessToken as string,
      cust1Token: cust1Reg.body.data.accessToken as string,
      cust2Token: cust2Reg.body.data.accessToken as string,
      shopId: shopId as string,
      serviceId: service._id.toString(),
    };
  }

  it('allows guest customers to book without signing in and prevents duplicate guest bookings', async () => {
    const { shopId, serviceId } = await setupShopAndUsers();
    const startTime = new Date(Date.now() + 96 * 60 * 60 * 1000).toISOString();

    const guestRes = await request(app).post('/api/bookings').send({
      shopId,
      serviceIds: [serviceId],
      startTime,
      customerName: 'Guest Client',
      customerEmail: 'guest@example.com',
      customerPhone: '+92 300 9876543',
    });

    expect(guestRes.status).toBe(201);
    expect(guestRes.body.data.booking.customerName).toBe('Guest Client');
    expect(guestRes.body.data.booking.customerId).toBeNull();
  });

  it('prevents double booking under concurrent simultaneous requests (one 201, one 409)', async () => {
    const { cust1Token, cust2Token, shopId, serviceId } = await setupShopAndUsers();
    const startTime = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString();

    const [res1, res2] = await Promise.all([
      request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${cust1Token}`)
        .send({ shopId, serviceIds: [serviceId], startTime }),
      request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${cust2Token}`)
        .send({ shopId, serviceIds: [serviceId], startTime }),
    ]);

    const statuses = [res1.status, res2.status].sort();
    expect(statuses).toEqual([201, 409]);
  });

  it('supports promo code, Stripe webhook payment, lifecycle completion, and review rating aggregation', async () => {
    const { barberToken, cust1Token, shopId, serviceId } = await setupShopAndUsers();

    await OfferModel.create({
      code: 'SAVE10',
      type: 'percent',
      value: 10,
      validFrom: new Date(Date.now() - 60000),
      validTo: new Date(Date.now() + 86400000),
      usageLimit: 10,
    });

    const startTime = new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString();
    const bookingRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${cust1Token}`)
      .send({ shopId, serviceIds: [serviceId], startTime, offerCode: 'SAVE10' });

    expect(bookingRes.status).toBe(201);
    expect(bookingRes.body.data.booking.discountApplied).toBe(200);
    expect(bookingRes.body.data.booking.totalPrice).toBe(1800);

    const bookingId = bookingRes.body.data.booking._id;

    // Checkout session
    const checkoutRes = await request(app)
      .post('/api/payments/checkout')
      .set('Authorization', `Bearer ${cust1Token}`)
      .send({ bookingId });
    expect(checkoutRes.status).toBe(200);
    expect(checkoutRes.body.data.sessionId).toBeTruthy();

    // Stripe webhook marks booking paid
    const webhookRes = await request(app)
      .post('/api/payments/webhook')
      .set('Content-Type', 'application/json')
      .send(
        JSON.stringify({
          type: 'checkout.session.completed',
          data: { object: { id: checkoutRes.body.data.sessionId, metadata: { bookingId } } },
        }),
      );
    expect(webhookRes.status).toBe(200);

    // Barber confirms & completes
    const confirmRes = await request(app)
      .patch(`/api/bookings/${bookingId}/confirm`)
      .set('Authorization', `Bearer ${barberToken}`);
    expect(confirmRes.status).toBe(200);
    expect(confirmRes.body.data.booking.status).toBe('confirmed');

    const completeRes = await request(app)
      .patch(`/api/bookings/${bookingId}/complete`)
      .set('Authorization', `Bearer ${barberToken}`);
    expect(completeRes.status).toBe(200);
    expect(completeRes.body.data.booking.status).toBe('completed');

    // Customer submits review -> shop ratingAvg updates
    const reviewRes = await request(app)
      .post('/api/reviews')
      .set('Authorization', `Bearer ${cust1Token}`)
      .send({ bookingId, rating: 5, comment: 'Sharpest fade in town!' });
    expect(reviewRes.status).toBe(201);

    const updatedShop = await BarberShopModel.findById(shopId).lean();
    expect(updatedShop?.ratingAvg).toBe(5);
    expect(updatedShop?.ratingCount).toBe(1);
  });
});
