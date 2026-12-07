import mongoose, { Document, Schema } from 'mongoose';

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'no_show';
export type PaymentStatus = 'unpaid' | 'paid' | 'refunded';

export interface IBooking extends Document {
  _id: mongoose.Types.ObjectId;
  customerId?: mongoose.Types.ObjectId | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shopId: mongoose.Types.ObjectId;
  staffId?: mongoose.Types.ObjectId | null;
  serviceIds: mongoose.Types.ObjectId[];
  startTime: Date;
  endTime: Date;
  status: BookingStatus;
  totalPrice: number;
  discountApplied: number;
  offerCode?: string;
  paymentStatus: PaymentStatus;
  stripeSessionId?: string;
  stripePaymentIntentId?: string;
  cancelReason?: string;
  reminded24h: boolean;
  reminded1h: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const bookingSchema = new Schema<IBooking>(
  {
    customerId: { type: Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    customerName: { type: String, required: true, trim: true, maxlength: 120 },
    customerEmail: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    customerPhone: { type: String, required: true, trim: true, maxlength: 30 },
    shopId: { type: Schema.Types.ObjectId, ref: 'BarberShop', required: true, index: true },
    staffId: { type: Schema.Types.ObjectId, ref: 'StaffBarber', default: null, index: true },
    serviceIds: [{ type: Schema.Types.ObjectId, ref: 'Service', required: true }],
    startTime: { type: Date, required: true, index: true },
    endTime: { type: Date, required: true },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'completed', 'cancelled', 'no_show'],
      default: 'pending',
      index: true,
    },
    totalPrice: { type: Number, required: true, min: 0 },
    discountApplied: { type: Number, default: 0, min: 0 },
    offerCode: { type: String, trim: true, uppercase: true },
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'paid', 'refunded'],
      default: 'unpaid',
    },
    stripeSessionId: { type: String, trim: true, index: true },
    stripePaymentIntentId: { type: String, trim: true },
    cancelReason: { type: String, trim: true, maxlength: 300 },
    reminded24h: { type: Boolean, default: false },
    reminded1h: { type: Boolean, default: false },
  },
  { timestamps: true },
);

// Database-level protection against double-booking the same shop/barber slot
bookingSchema.index(
  { shopId: 1, staffId: 1, startTime: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ['pending', 'confirmed'] } },
    name: 'unique_active_shop_staff_slot',
  },
);

export const BookingModel: mongoose.Model<IBooking> =
  (mongoose.models.Booking as mongoose.Model<IBooking>) ||
  mongoose.model<IBooking>('Booking', bookingSchema);
