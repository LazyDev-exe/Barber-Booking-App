import { ApiError } from '../../utils/ApiError';
import { cached } from '../../config/redis';
import {
  formatMinutesToHHMM,
  getDayOfWeekForDate,
  localDateMinutesToUtc,
  parseTimeToMinutes,
} from '../../utils/timezone';
import { BarberShopModel } from '../barbers/barber.model';
import { BookingModel } from '../bookings/booking.model';
import { ServiceModel } from '../services/service.model';

export interface GeneratedSlot {
  startTimeUtc: string;
  endTimeUtc: string;
  localTime: string;
  localEndTime: string;
  timezone: string;
}

export async function getAvailableSlots(input: {
  shopId: string;
  date: string;
  serviceIds?: string;
  staffId?: string;
}) {
  const key = `${input.shopId}|${input.date}|${input.serviceIds ?? ''}|${input.staffId ?? ''}`;
  // Short TTL: availability is also invalidated instantly on every booking change
  return cached('slots', key, 20, () => getAvailableSlotsUncached(input));
}

async function getAvailableSlotsUncached(input: {
  shopId: string;
  date: string;
  serviceIds?: string;
  staffId?: string;
}) {
  const shop = await BarberShopModel.findById(input.shopId).lean();
  if (!shop || !shop.isActive) {
    throw new ApiError(404, 'SHOP_NOT_FOUND', 'Barber shop not found.');
  }

  let totalDurationMin = 30;
  if (input.serviceIds && input.serviceIds.trim()) {
    const ids = input.serviceIds
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const services = await ServiceModel.find({
      _id: { $in: ids },
      shopId: shop._id,
      isActive: true,
    }).lean();

    if (services.length !== ids.length) {
      throw new ApiError(400, 'INVALID_SERVICES', 'One or more services were not found for this shop.');
    }
    totalDurationMin = services.reduce((sum, s) => sum + s.durationMin, 0);
  }

  const dayOfWeek = getDayOfWeekForDate(input.date);
  const workingDay = shop.workingHours.find((wh) => wh.dayOfWeek === dayOfWeek);

  if (!workingDay || !workingDay.isOpen) {
    return {
      date: input.date,
      timezone: shop.timezone,
      durationMin: totalDurationMin,
      slots: [] as GeneratedSlot[],
    };
  }

  const openMin = parseTimeToMinutes(workingDay.open);
  const closeMin = parseTimeToMinutes(workingDay.close);
  const stepMin = totalDurationMin < 30 ? 15 : 30;

  const dayStartUtc = localDateMinutesToUtc(input.date, openMin, shop.timezone);
  const dayEndUtc = localDateMinutesToUtc(input.date, closeMin, shop.timezone);

  const bookingQuery: Record<string, unknown> = {
    shopId: shop._id,
    status: { $in: ['pending', 'confirmed'] },
    startTime: { $lt: dayEndUtc },
    endTime: { $gt: dayStartUtc },
  };
  if (input.staffId) {
    bookingQuery.staffId = input.staffId;
  }

  const existingBookings = await BookingModel.find(bookingQuery)
    .select('startTime endTime')
    .lean();

  const breakWindows = (workingDay.breaks || []).map((b) => ({
    start: parseTimeToMinutes(b.start),
    end: parseTimeToMinutes(b.end),
  }));

  const slots: GeneratedSlot[] = [];

  for (let startMin = openMin; startMin + totalDurationMin <= closeMin; startMin += stepMin) {
    const endMin = startMin + totalDurationMin;

    // Skip if slot overlaps any break window
    const overlapsBreak = breakWindows.some((b) => startMin < b.end && endMin > b.start);
    if (overlapsBreak) continue;

    const slotStartUtc = localDateMinutesToUtc(input.date, startMin, shop.timezone);
    const slotEndUtc = new Date(slotStartUtc.getTime() + totalDurationMin * 60000);

    // Skip if slot overlaps an existing active booking
    const overlapsBooking = existingBookings.some(
      (b) => slotStartUtc < b.endTime && slotEndUtc > b.startTime,
    );
    if (overlapsBooking) continue;

    slots.push({
      startTimeUtc: slotStartUtc.toISOString(),
      endTimeUtc: slotEndUtc.toISOString(),
      localTime: formatMinutesToHHMM(startMin),
      localEndTime: formatMinutesToHHMM(endMin),
      timezone: shop.timezone,
    });
  }

  return {
    date: input.date,
    timezone: shop.timezone,
    durationMin: totalDurationMin,
    slots,
  };
}
