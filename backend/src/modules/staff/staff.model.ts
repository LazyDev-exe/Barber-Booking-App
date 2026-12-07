import mongoose, { Document, Schema } from 'mongoose';

export interface IStaffBarber extends Document {
  _id: mongoose.Types.ObjectId;
  shopId: mongoose.Types.ObjectId;
  name: string;
  specialty: string;
  experienceYears: number;
  bio?: string;
  phone?: string;
  avatarUrl?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const staffBarberSchema = new Schema<IStaffBarber>(
  {
    shopId: { type: Schema.Types.ObjectId, ref: 'BarberShop', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    specialty: { type: String, required: true, trim: true, maxlength: 160 },
    experienceYears: { type: Number, default: 2, min: 0, max: 60 },
    bio: { type: String, trim: true, maxlength: 400 },
    phone: { type: String, trim: true, maxlength: 30 },
    avatarUrl: { type: String, trim: true, maxlength: 2000000 },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

export const StaffBarberModel: mongoose.Model<IStaffBarber> =
  (mongoose.models.StaffBarber as mongoose.Model<IStaffBarber>) ||
  mongoose.model<IStaffBarber>('StaffBarber', staffBarberSchema);
