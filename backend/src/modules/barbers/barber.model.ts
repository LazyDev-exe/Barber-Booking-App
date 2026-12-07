import mongoose, { Document, Schema } from 'mongoose';
import { env } from '../../config/env';

export interface IBreakWindow {
  start: string; // HH:MM
  end: string; // HH:MM
}

export interface IWorkingHour {
  dayOfWeek: number; // 0 (Sun) - 6 (Sat)
  isOpen: boolean;
  open: string; // HH:MM
  close: string; // HH:MM
  breaks: IBreakWindow[];
}

export interface IBarberShop extends Document {
  _id: mongoose.Types.ObjectId;
  ownerId: mongoose.Types.ObjectId;
  shopName: string;
  description: string;
  address: string;
  location: {
    type: 'Point';
    coordinates: [number, number]; // [lng, lat]
  };
  phone: string;
  timezone: string;
  workingHours: IWorkingHour[];
  gallery: string[];
  ratingAvg: number;
  ratingCount: number;
  isVerified: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export const defaultWorkingHours = (): IWorkingHour[] =>
  [0, 1, 2, 3, 4, 5, 6].map((dayOfWeek) => ({
    dayOfWeek,
    isOpen: dayOfWeek !== 0, // Closed Sunday by default
    open: '09:00',
    close: '21:00',
    breaks: [{ start: '13:30', end: '14:30' }],
  }));

const breakSchema = new Schema<IBreakWindow>(
  {
    start: { type: String, required: true },
    end: { type: String, required: true },
  },
  { _id: false },
);

const workingHourSchema = new Schema<IWorkingHour>(
  {
    dayOfWeek: { type: Number, required: true, min: 0, max: 6 },
    isOpen: { type: Boolean, default: true },
    open: { type: String, required: true, default: '09:00' },
    close: { type: String, required: true, default: '21:00' },
    breaks: { type: [breakSchema], default: [] },
  },
  { _id: false },
);

const barberShopSchema = new Schema<IBarberShop>(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    shopName: { type: String, required: true, trim: true, maxlength: 140 },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: 'Precision grooming and classic barbering.',
    },
    address: { type: String, required: true, trim: true, maxlength: 300 },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        required: true,
        default: 'Point',
      },
      coordinates: {
        type: [Number],
        required: true,
        validate: {
          validator: (val: number[]) =>
            Array.isArray(val) &&
            val.length === 2 &&
            val[0] >= -180 &&
            val[0] <= 180 &&
            val[1] >= -90 &&
            val[1] <= 90,
          message: 'Coordinates must be [longitude, latitude].',
        },
      },
    },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    timezone: { type: String, default: env.DEFAULT_TIMEZONE, trim: true },
    workingHours: { type: [workingHourSchema], default: defaultWorkingHours },
    gallery: { type: [String], default: [] },
    ratingAvg: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0, min: 0 },
    isVerified: { type: Boolean, default: false, index: true },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

barberShopSchema.index({ location: '2dsphere' });
barberShopSchema.index({ shopName: 'text', description: 'text', address: 'text' });

export const BarberShopModel: mongoose.Model<IBarberShop> =
  (mongoose.models.BarberShop as mongoose.Model<IBarberShop>) ||
  mongoose.model<IBarberShop>('BarberShop', barberShopSchema);
