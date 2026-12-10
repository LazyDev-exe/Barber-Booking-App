import mongoose from 'mongoose';
import { sendEmail } from '../../config/email';
import { env } from '../../config/env';
import { stripeClient } from '../../config/stripe';
import { ApiError } from '../../utils/ApiError';
import { bumpCacheVersion } from '../../config/redis';
import { BarberShopModel } from '../barbers/barber.model';
import { createNotification } from '../notifications/notification.service';
import { OfferModel } from '../offers/offer.model';
import { validateOffer } from '../offers/offer.service';
import { ServiceModel } from '../services/service.model';
import { StaffBarberModel } from '../staff/staff.model';
import { UserModel } from '../users/user.model';
import { BookingModel } from './booking.model';

export async function createBooking(
  customerId: string | null,
  input: {
    shopId: string;
    staffId?: string | null;
    serviceIds: string[];
    startTime: string;
    offerCode?: string;
    customerName?: string;
    customerEmail?: string;
    customerPhone?: string;
  },
) {
  const shop = await BarberShopModel.findById(input.shopId);
  if (!shop || !shop.isActive) {
    throw new ApiError(404, 'SHOP_NOT_FOUND', 'Barber shop not found.');
  }

  let customerName = input.customerName?.trim() || '';
  let customerEmail = input.customerEmail?.trim().toLowerCase() || '';
  let customerPhone = input.customerPhone?.trim() || '';

  if (customerId) {
    const user = await UserModel.findById(customerId).select('name email phone').lean();
    if (user) {
      customerName = customerName || user.name;
      customerEmail = customerEmail || user.email;
      customerPhone = customerPhone || user.phone || 'Not provided';
    }
  }

  if (!customerName || !customerEmail || !customerPhone) {
    throw new ApiError(
      400,
      'CUSTOMER_DETAILS_REQUIRED',
      'Please enter your name, email address, and WhatsApp phone number.',
    );
  }

  const uniqueServiceIds = [...new Set(input.serviceIds)];
  const services = await ServiceModel.find({
    _id: { $in: uniqueServiceIds },
    shopId: shop._id,
    isActive: true,
  });

  if (services.length !== uniqueServiceIds.length) {
    throw new ApiError(400, 'INVALID_SERVICES', 'One or more selected services are invalid for this shop.');
  }

  const totalDurationMin = services.reduce((sum, s) => sum + s.durationMin, 0);
  const subtotal = services.reduce((sum, s) => sum + s.price, 0);

  const startTime = new Date(input.startTime);
  if (Number.isNaN(startTime.getTime())) {
    throw new ApiError(400, 'INVALID_START_TIME', 'Invalid start time.');
  }
  const endTime = new Date(startTime.getTime() + totalDurationMin * 60000);

  let discountApplied = 0;
  let finalPrice = subtotal;
  let appliedCode: string | undefined;

  if (input.offerCode) {
    const offerResult = await validateOffer({
      code: input.offerCode,
      shopId: shop._id.toString(),
      subtotal,
    });
    discountApplied = offerResult.discountApplied;
    finalPrice = offerResult.finalPrice;
    appliedCode = offerResult.offer.code;
  }

  let staffDoc = null;
  if (input.staffId) {
    staffDoc = await StaffBarberModel.findOne({
      _id: input.staffId,
      shopId: shop._id,
      isActive: true,
    }).lean();
    if (!staffDoc) {
      throw new ApiError(400, 'INVALID_STAFF', 'Selected barber is not available at this shop.');
    }
  }

  const overlappingFilter: Record<string, unknown> = {
    shopId: shop._id,
    status: { $in: ['pending', 'confirmed'] },
    startTime: { $lt: endTime },
    endTime: { $gt: startTime },
  };
  if (staffDoc) {
    overlappingFilter.staffId = staffDoc._id;
  } else {
    overlappingFilter.staffId = null;
  }

  const overlapping = await BookingModel.findOne(overlappingFilter).lean();

  if (overlapping) {
    throw new ApiError(409, 'SLOT_CONFLICT', 'This time slot is already booked.');
  }

  let booking;
  try {
    booking = await BookingModel.create({
      customerId: customerId ? new mongoose.Types.ObjectId(customerId) : null,
      customerName,
      customerEmail,
      customerPhone,
      shopId: shop._id,
      staffId: staffDoc ? staffDoc._id : null,
      serviceIds: services.map((s) => s._id),
      startTime,
      endTime,
      status: 'pending',
      totalPrice: finalPrice,
      discountApplied,
      offerCode: appliedCode,
      paymentStatus: 'unpaid',
    });
  } catch (err: unknown) {
    if (typeof err === 'object' && err !== null && 'code' in err && (err as { code?: number }).code === 11000) {
      throw new ApiError(409, 'SLOT_CONFLICT', 'This time slot was just booked by another customer.');
    }
    throw err;
  }

  if (appliedCode) {
    await OfferModel.updateOne({ code: appliedCode }, { $inc: { usedCount: 1 } });
  }
  await bumpCacheVersion('slots');

  await Promise.all([
    customerId
      ? createNotification({
          userId: customerId,
          title: 'Booking Requested',
          body: `Your appointment at ${shop.shopName} has been scheduled.`,
          type: 'booking_created',
        })
      : Promise.resolve(),
    createNotification({
      userId: shop.ownerId.toString(),
      title: 'New Booking Received',
      body: `${customerName} booked ${services.map((s) => s.name).join(', ')} at ${shop.shopName}.`,
      type: 'booking_created',
    }),
    sendEmail({
      to: customerEmail,
      subject: `Booking Confirmed — ${shop.shopName}`,
      html: `<p>Hi ${customerName},</p><p>Your appointment at <strong>${shop.shopName}</strong> (${shop.address}) is scheduled for <strong>${startTime.toUTCString()}</strong>.</p><p>Services: ${services.map((s) => s.name).join(', ')}<br/>Total: PKR ${finalPrice}</p>`,
    }),
  ]);

  return booking.toObject();
}

export async function listMyBookings(customerId: string) {
  return BookingModel.find({ customerId })
    .populate('shopId', 'shopName address phone ratingAvg gallery')
    .populate('serviceIds', 'name price durationMin category')
    .sort({ startTime: -1 })
    .lean();
}

export async function listShopBookings(ownerId: string, userRole: string, shopId?: string) {
  const shopFilter =
    userRole === 'admin'
      ? shopId
        ? { _id: shopId }
        : {}
      : shopId
        ? { _id: shopId, ownerId }
        : { ownerId };

  const shops = await BarberShopModel.find(shopFilter).select('_id').lean();
  const shopIds = shops.map((s) => s._id);

  return BookingModel.find({ shopId: { $in: shopIds } })
    .populate('customerId', 'name email phone')
    .populate('shopId', 'shopName address')
    .populate('staffId', 'name specialty')
    .populate('serviceIds', 'name price durationMin category')
    .sort({ startTime: -1 })
    .lean();
}

export async function cancelBooking(
  bookingId: string,
  userId: string,
  userRole: string,
  reason?: string,
) {
  const booking = await BookingModel.findById(bookingId);
  if (!booking) {
    throw new ApiError(404, 'BOOKING_NOT_FOUND', 'Booking not found.');
  }

  const shop = await BarberShopModel.findById(booking.shopId);
  const isCustomer = booking.customerId?.toString() === userId;
  const isShopOwner = shop && shop.ownerId.toString() === userId;
  const isAdmin = userRole === 'admin';

  if (!isCustomer && !isShopOwner && !isAdmin) {
    throw new ApiError(403, 'FORBIDDEN', 'You do not have permission to cancel this booking.');
  }

  if (booking.status === 'cancelled' || booking.status === 'completed') {
    throw new ApiError(400, 'INVALID_TRANSITION', `Cannot cancel a ${booking.status} booking.`);
  }

  if (isCustomer && !isShopOwner && !isAdmin) {
    const hoursUntilStart = (booking.startTime.getTime() - Date.now()) / (1000 * 60 * 60);
    if (hoursUntilStart < env.BOOKING_CANCEL_MIN_HOURS) {
      throw new ApiError(
        400,
        'CANCEL_WINDOW_PASSED',
        `Cancellations must be made at least ${env.BOOKING_CANCEL_MIN_HOURS} hours before the appointment.`,
      );
    }
  }

  booking.status = 'cancelled';
  if (reason) booking.cancelReason = reason;

  if (booking.paymentStatus === 'paid') {
    if (stripeClient && booking.stripePaymentIntentId) {
      await stripeClient.refunds.create({ payment_intent: booking.stripePaymentIntentId });
    }
    booking.paymentStatus = 'refunded';
  }

  await booking.save();
  await bumpCacheVersion('slots');

  if (booking.customerId) {
    await createNotification({
      userId: booking.customerId.toString(),
      title: 'Booking Cancelled',
      body: `Your booking${shop ? ` at ${shop.shopName}` : ''} was cancelled.`,
      type: 'booking_cancelled',
    });
  }

  return booking.toObject();
}

export async function confirmBooking(bookingId: string, userId: string, userRole: string) {
  const booking = await BookingModel.findById(bookingId);
  if (!booking) throw new ApiError(404, 'BOOKING_NOT_FOUND', 'Booking not found.');

  const shop = await BarberShopModel.findById(booking.shopId);
  if (!shop || (userRole !== 'admin' && shop.ownerId.toString() !== userId)) {
    throw new ApiError(403, 'FORBIDDEN', 'Only the shop owner can confirm this booking.');
  }

  if (booking.status !== 'pending') {
    throw new ApiError(400, 'INVALID_TRANSITION', `Cannot confirm a ${booking.status} booking.`);
  }

  booking.status = 'confirmed';
  await booking.save();
  await bumpCacheVersion('slots');

  if (booking.customerId) {
    await createNotification({
      userId: booking.customerId.toString(),
      title: 'Booking Confirmed',
      body: `${shop.shopName} has confirmed your appointment.`,
      type: 'booking_confirmed',
    });
  }

  return booking.toObject();
}

export async function completeBooking(bookingId: string, userId: string, userRole: string) {
  const booking = await BookingModel.findById(bookingId);
  if (!booking) throw new ApiError(404, 'BOOKING_NOT_FOUND', 'Booking not found.');

  const shop = await BarberShopModel.findById(booking.shopId);
  if (!shop || (userRole !== 'admin' && shop.ownerId.toString() !== userId)) {
    throw new ApiError(403, 'FORBIDDEN', 'Only the shop owner can complete this booking.');
  }

  if (!['pending', 'confirmed'].includes(booking.status)) {
    throw new ApiError(400, 'INVALID_TRANSITION', `Cannot complete a ${booking.status} booking.`);
  }

  booking.status = 'completed';
  await booking.save();
  await bumpCacheVersion('slots');

  if (booking.customerId) {
    await createNotification({
      userId: booking.customerId.toString(),
      title: 'Visit Completed',
      body: `Thanks for visiting ${shop.shopName}!`,
      type: 'booking_completed',
    });
  }

  return booking.toObject();
}
