import mongoose, { Document, Schema } from 'mongoose';

export type ServiceCategory =
  | 'haircut'
  | 'beard'
  | 'coloring'
  | 'skincare'
  | 'shave'
  | 'facial'
  | 'other';

export interface IService extends Document {
  _id: mongoose.Types.ObjectId;
  shopId: mongoose.Types.ObjectId;
  name: string;
  category: ServiceCategory;
  price: number;
  durationMin: number;
  description?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const serviceSchema = new Schema<IService>(
  {
    shopId: { type: Schema.Types.ObjectId, ref: 'BarberShop', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    category: {
      type: String,
      enum: ['haircut', 'beard', 'coloring', 'skincare', 'shave', 'facial', 'other'],
      default: 'haircut',
      index: true,
    },
    price: { type: Number, required: true, min: 0 },
    durationMin: { type: Number, required: true, min: 5, max: 480 },
    description: { type: String, trim: true, maxlength: 400 },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

export const ServiceModel: mongoose.Model<IService> =
  (mongoose.models.Service as mongoose.Model<IService>) ||
  mongoose.model<IService>('Service', serviceSchema);
