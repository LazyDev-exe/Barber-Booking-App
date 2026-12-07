import mongoose, { Document, Schema } from 'mongoose';

export interface IFavorite extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  shopId: mongoose.Types.ObjectId;
  createdAt: Date;
}

const favoriteSchema = new Schema<IFavorite>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    shopId: { type: Schema.Types.ObjectId, ref: 'BarberShop', required: true },
  },
  { timestamps: true },
);

favoriteSchema.index({ userId: 1, shopId: 1 }, { unique: true });

export const FavoriteModel: mongoose.Model<IFavorite> =
  (mongoose.models.Favorite as mongoose.Model<IFavorite>) ||
  mongoose.model<IFavorite>('Favorite', favoriteSchema);
