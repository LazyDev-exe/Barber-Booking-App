import { sendEmail } from '../../config/email';
import { BookingModel } from '../bookings/booking.model';
import { createNotification } from '../notifications/notification.service';

interface PopulatedUser {
  _id: { toString(): string };
  name: string;
  email: string;
}

interface PopulatedShop {
  shopName: string;
  address: string;
}

/**
 * Serverless-safe reminder dispatcher invoked by Vercel Cron (GET /api/cron/reminders).
 * Finds active bookings within 24h and 1h windows and sends reminders once per window.
 */
export async function processUpcomingReminders(now = new Date()) {
  const in1h = new Date(now.getTime() + 60 * 60 * 1000);
  const in24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);

  const [due24h, due1h] = await Promise.all([
    BookingModel.find({
      status: { $in: ['pending', 'confirmed'] },
      reminded24h: false,
      startTime: { $gt: in1h, $lte: in24h },
    })
      .populate('customerId', 'name email')
      .populate('shopId', 'shopName address'),
    BookingModel.find({
      status: { $in: ['pending', 'confirmed'] },
      reminded1h: false,
      startTime: { $gt: now, $lte: in1h },
    })
      .populate('customerId', 'name email')
      .populate('shopId', 'shopName address'),
  ]);

  let sent24h = 0;
  for (const booking of due24h) {
    const customer = booking.customerId as unknown as PopulatedUser | null;
    const shop = booking.shopId as unknown as PopulatedShop | null;
    const recipientEmail = customer?.email || booking.customerEmail;
    const recipientName = customer?.name || booking.customerName;
    if (recipientEmail) {
      await Promise.all([
        customer
          ? createNotification({
              userId: customer._id.toString(),
              title: 'Appointment Tomorrow',
              body: `Reminder: your visit at ${shop?.shopName || 'your barber'} is within 24 hours.`,
              type: 'booking_reminder',
            })
          : Promise.resolve(),
        sendEmail({
          to: recipientEmail,
          subject: `24-hour reminder — ${shop?.shopName || 'BarberHub'}`,
          html: `<p>Hi ${recipientName},</p><p>Reminder: your appointment at <strong>${shop?.shopName || 'BarberHub'}</strong> is coming up on ${booking.startTime.toUTCString()}.</p>`,
        }),
      ]);
    }
    booking.reminded24h = true;
    await booking.save();
    sent24h += 1;
  }

  let sent1h = 0;
  for (const booking of due1h) {
    const customer = booking.customerId as unknown as PopulatedUser | null;
    const shop = booking.shopId as unknown as PopulatedShop | null;
    const recipientEmail = customer?.email || booking.customerEmail;
    const recipientName = customer?.name || booking.customerName;
    if (recipientEmail) {
      await Promise.all([
        customer
          ? createNotification({
              userId: customer._id.toString(),
              title: 'Appointment in 1 Hour',
              body: `Reminder: your visit at ${shop?.shopName || 'your barber'} starts within 1 hour.`,
              type: 'booking_reminder',
            })
          : Promise.resolve(),
        sendEmail({
          to: recipientEmail,
          subject: `1-hour reminder — ${shop?.shopName || 'BarberHub'}`,
          html: `<p>Hi ${recipientName},</p><p>Your appointment at <strong>${shop?.shopName || 'BarberHub'}</strong> starts in under an hour (${booking.startTime.toUTCString()}).</p>`,
        }),
      ]);
    }
    booking.reminded1h = true;
    await booking.save();
    sent1h += 1;
  }

  return { sent24h, sent1h, processedAt: now.toISOString() };
}
