import Stripe from 'stripe';
import { env } from '../../config/env';
import { isStripeConfigured, stripeClient } from '../../config/stripe';
import { ApiError } from '../../utils/ApiError';
import { BarberShopModel } from '../barbers/barber.model';
import { BookingModel } from '../bookings/booking.model';
import { createNotification } from '../notifications/notification.service';

export async function createCheckoutSession(customerId: string | null, bookingId: string) {
  const booking = await BookingModel.findById(bookingId);
  if (!booking) {
    throw new ApiError(404, 'BOOKING_NOT_FOUND', 'Booking not found.');
  }
  if (booking.customerId && customerId && booking.customerId.toString() !== customerId) {
    throw new ApiError(403, 'FORBIDDEN', 'You can only pay for your own booking.');
  }
  if (booking.paymentStatus === 'paid') {
    throw new ApiError(400, 'ALREADY_PAID', 'This booking is already paid.');
  }
  if (booking.status === 'cancelled') {
    throw new ApiError(400, 'BOOKING_CANCELLED', 'Cannot pay for a cancelled booking.');
  }

  const shop = await BarberShopModel.findById(booking.shopId).lean();

  if (!isStripeConfigured() || !stripeClient) {
    // Safe test-mode placeholder response when STRIPE_SECRET_KEY is TODO(user)
    const mockSessionId = `cs_test_mock_${booking._id.toString()}`;
    booking.stripeSessionId = mockSessionId;
    await booking.save();
    return {
      mode: 'mock',
      sessionId: mockSessionId,
      checkoutUrl: `${env.APP_URL}/bookings/success?bookingId=${booking._id.toString()}&mockPayment=true`,
      amount: booking.totalPrice,
      currency: env.STRIPE_CURRENCY,
    };
  }

  const session = await stripeClient.checkout.sessions.create({
    mode: 'payment',
    payment_method_types: ['card'],
    line_items: [
      {
        price_data: {
          currency: env.STRIPE_CURRENCY.toLowerCase(),
          product_data: {
            name: `BarberHub Appointment — ${shop?.shopName || 'Barber Shop'}`,
            description: `Booking #${booking._id.toString()}`,
          },
          unit_amount: Math.round(booking.totalPrice * 100),
        },
        quantity: 1,
      },
    ],
    metadata: {
      bookingId: booking._id.toString(),
      customerId: customerId || 'guest',
    },
    success_url: `${env.APP_URL}/bookings/success?bookingId=${booking._id.toString()}&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${env.APP_URL}/bookings/me?cancelled=true`,
  });

  booking.stripeSessionId = session.id;
  await booking.save();

  return {
    mode: 'stripe',
    sessionId: session.id,
    checkoutUrl: session.url,
    amount: booking.totalPrice,
    currency: env.STRIPE_CURRENCY,
  };
}

export async function handleStripeWebhook(rawBody: Buffer, signature?: string) {
  let event: Stripe.Event;

  if (stripeClient && env.STRIPE_WEBHOOK_SECRET && !env.STRIPE_WEBHOOK_SECRET.includes('TODO_user')) {
    if (!signature) {
      throw new ApiError(400, 'MISSING_SIGNATURE', 'Missing stripe-signature header.');
    }
    try {
      event = stripeClient.webhooks.constructEvent(rawBody, signature, env.STRIPE_WEBHOOK_SECRET);
    } catch {
      throw new ApiError(400, 'INVALID_SIGNATURE', 'Invalid Stripe webhook signature.');
    }
  } else {
    // Allow test-mode JSON payload verification when Stripe webhook secret is not configured
    try {
      event = JSON.parse(rawBody.toString('utf8')) as Stripe.Event;
    } catch {
      throw new ApiError(400, 'INVALID_PAYLOAD', 'Invalid webhook JSON payload.');
    }
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    const bookingId = session.metadata?.bookingId;
    if (bookingId) {
      const booking = await BookingModel.findById(bookingId);
      if (booking && booking.paymentStatus !== 'paid') {
        booking.paymentStatus = 'paid';
        booking.stripeSessionId = session.id;
        if (typeof session.payment_intent === 'string') {
          booking.stripePaymentIntentId = session.payment_intent;
        }
        await booking.save();

        if (booking.customerId) {
          await createNotification({
            userId: booking.customerId.toString(),
            title: 'Payment Confirmed',
            body: `Your payment of PKR ${booking.totalPrice} was received.`,
            type: 'payment_succeeded',
          });
        }
      }
    }
  }

  return { received: true, type: event.type };
}
