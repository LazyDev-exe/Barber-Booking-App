import request from 'supertest';
import { app } from '../src/app';
import { BarberShopModel } from '../src/modules/barbers/barber.model';
import { BookingModel } from '../src/modules/bookings/booking.model';
import { ServiceModel } from '../src/modules/services/service.model';
import { UserModel } from '../src/modules/users/user.model';
import { localDateMinutesToUtc } from '../src/utils/timezone';

describe('Slot Generation API (/api/shops/:id/slots)', () => {
  it('excludes breaks, existing bookings, and respects total service duration', async () => {
    const owner = await UserModel.create({
      name: 'Owner',
      email: 'owner@slots.test',
      passwordHash: 'hash',
      role: 'barber',
    });
    const customer = await UserModel.create({
      name: 'Customer',
      email: 'cust@slots.test',
      passwordHash: 'hash',
      role: 'customer',
    });

    const shop = await BarberShopModel.create({
      ownerId: owner._id,
      shopName: 'Clifton Test Cuts',
      address: 'Clifton, Karachi',
      location: { type: 'Point', coordinates: [67.0304, 24.8138] },
      phone: '+923001112233',
      timezone: 'Asia/Karachi',
      workingHours: [
        { dayOfWeek: 0, isOpen: false, open: '09:00', close: '17:00', breaks: [] },
        {
          dayOfWeek: 1, // Monday
          isOpen: true,
          open: '09:00',
          close: '12:00',
          breaks: [{ start: '10:00', end: '10:30' }],
        },
      ],
    });

    const service = await ServiceModel.create({
      shopId: shop._id,
      name: 'Fade',
      category: 'haircut',
      price: 1500,
      durationMin: 30,
    });

    // Monday 2026-12-14: book 11:00-11:30 Asia/Karachi
    const bookedStart = localDateMinutesToUtc('2026-12-14', 11 * 60, 'Asia/Karachi');
    await BookingModel.create({
      customerId: customer._id,
      customerName: customer.name,
      customerEmail: customer.email,
      customerPhone: '+923001112233',
      shopId: shop._id,
      serviceIds: [service._id],
      startTime: bookedStart,
      endTime: new Date(bookedStart.getTime() + 30 * 60000),
      status: 'confirmed',
      totalPrice: 1500,
    });

    const mondayRes = await request(app)
      .get(`/api/shops/${shop._id.toString()}/slots`)
      .query({ date: '2026-12-14', serviceIds: service._id.toString() });

    expect(mondayRes.status).toBe(200);
    const localTimes = mondayRes.body.data.slots.map((s: { localTime: string }) => s.localTime);
    // 09:00, 09:30, [10:00 break], 10:30, [11:00 booked], 11:30
    expect(localTimes).toEqual(['09:00', '09:30', '10:30', '11:30']);

    // Sunday 2026-12-13 is closed
    const sundayRes = await request(app)
      .get(`/api/shops/${shop._id.toString()}/slots`)
      .query({ date: '2026-12-13', serviceIds: service._id.toString() });
    expect(sundayRes.status).toBe(200);
    expect(sundayRes.body.data.slots).toEqual([]);
  });
});
