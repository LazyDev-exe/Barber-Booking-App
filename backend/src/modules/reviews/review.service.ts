import mongoose from 'mongoose';
import { ApiError } from '../../utils/ApiError';
import { BarberShopModel } from '../barbers/barber.model';
import { BookingModel } from '../bookings/booking.model';
import { ReviewModel } from './review.model';

async function recomputeShopRating(shopId: mongoose.Types.ObjectId) {
  const [stats] = await ReviewModel.aggregate([
    { $match: { shopId } },
    {
      $group: {
        _id: '$shopId',
        avg: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  const ratingAvg = stats ? Math.round(stats.avg * 10) / 10 : 0;
  const ratingCount = stats ? stats.count : 0;

  await BarberShopModel.findByIdAndUpdate(shopId, { ratingAvg, ratingCount });
}

export async function createReview(
  customerId: string,
  input: { bookingId: string; rating: number; comment: string },
) {
  const booking = await BookingModel.findById(input.bookingId);
  if (!booking) {
    throw new ApiError(404, 'BOOKING_NOT_FOUND', 'Booking not found.');
  }
  if (!booking.customerId || booking.customerId.toString() !== customerId) {
    throw new ApiError(403, 'FORBIDDEN', 'You can only review your own booking.');
  }
  if (booking.status !== 'completed') {
    throw new ApiError(400, 'BOOKING_NOT_COMPLETED', 'You can only review a completed booking.');
  }

  const existing = await ReviewModel.findOne({ bookingId: booking._id });
  if (existing) {
    throw new ApiError(409, 'REVIEW_EXISTS', 'A review already exists for this booking.');
  }

  const review = await ReviewModel.create({
    bookingId: booking._id,
    customerId: booking.customerId,
    shopId: booking.shopId,
    rating: input.rating,
    comment: input.comment,
  });

  await recomputeShopRating(booking.shopId);
  return review.toObject();
}

export async function updateReview(
  reviewId: string,
  customerId: string,
  updates: { rating?: number; comment?: string },
) {
  const review = await ReviewModel.findById(reviewId);
  if (!review) throw new ApiError(404, 'REVIEW_NOT_FOUND', 'Review not found.');
  if (review.customerId.toString() !== customerId) {
    throw new ApiError(403, 'FORBIDDEN', 'You can only edit your own review.');
  }

  if (updates.rating !== undefined) review.rating = updates.rating;
  if (updates.comment !== undefined) review.comment = updates.comment;
  await review.save();

  await recomputeShopRating(review.shopId);
  return review.toObject();
}

export async function listShopReviews(shopId: string) {
  return ReviewModel.find({ shopId })
    .populate('customerId', 'name avatarUrl')
    .sort({ createdAt: -1 })
    .lean();
}
