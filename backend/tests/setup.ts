import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { BarberShopModel } from '../src/modules/barbers/barber.model';
import { BookingModel } from '../src/modules/bookings/booking.model';
import { FavoriteModel } from '../src/modules/favorites/favorite.model';
import { OfferModel } from '../src/modules/offers/offer.model';
import { ReviewModel } from '../src/modules/reviews/review.model';
import { UserModel } from '../src/modules/users/user.model';

let mongoServer: MongoMemoryServer;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  await Promise.all([
    UserModel.syncIndexes(),
    BarberShopModel.syncIndexes(),
    BookingModel.syncIndexes(),
    ReviewModel.syncIndexes(),
    OfferModel.syncIndexes(),
    FavoriteModel.syncIndexes(),
  ]);
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});
