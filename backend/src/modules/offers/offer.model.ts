import mongoose, { Document, Schema } from 'mongoose';

export type OfferType = 'percent' | 'flat';

export interface IOffer extends Document {
  _id: mongoose.Types.ObjectId;
  shopId?: mongoose.Types.ObjectId | null;
  code: string;
  type: OfferType;
  value: number;
  validFrom: Date;
  validTo: Date;
  usageLimit: number;
  usedCount: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const offerSchema = new Schema<IOffer>(
  {
    shopId: { type: Schema.Types.ObjectId, ref: 'BarberShop', default: null, index: true },
    code: { type: String, required: true, unique: true, uppercase: true, trim: true, maxlength: 40 },
    type: { type: String, enum: ['percent', 'flat'], required: true },
    value: { type: Number, required: true, min: 0 },
    validFrom: { type: Date, required: true },
    validTo: { type: Date, required: true },
    usageLimit: { type: Number, required: true, min: 1 },
    usedCount: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const OfferModel: mongoose.Model<IOffer> =
  (mongoose.models.Offer as mongoose.Model<IOffer>) ||
  mongoose.model<IOffer>('Offer', offerSchema);
