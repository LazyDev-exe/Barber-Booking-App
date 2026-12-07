import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB } from '../config/db';
import { BarberShopModel, defaultWorkingHours } from '../modules/barbers/barber.model';
import { BookingModel } from '../modules/bookings/booking.model';
import { OfferModel } from '../modules/offers/offer.model';
import { ReviewModel } from '../modules/reviews/review.model';
import { ServiceModel } from '../modules/services/service.model';
import { StaffBarberModel } from '../modules/staff/staff.model';
import { UserModel } from '../modules/users/user.model';

async function seed() {
  await connectDB();
  console.log('Seeding BarberHub database (Karachi, Pakistan)...');

  await Promise.all([
    UserModel.deleteMany({}),
    BarberShopModel.deleteMany({}),
    ServiceModel.deleteMany({}),
    StaffBarberModel.deleteMany({}),
    BookingModel.deleteMany({}),
    ReviewModel.deleteMany({}),
    OfferModel.deleteMany({}),
  ]);

  const passwordHash = await bcrypt.hash('Password123!', 10);

  // 1 Admin
  await UserModel.create({
    name: 'BarberHub Admin',
    email: 'admin@barberhub.pk',
    phone: '+92 300 0000001',
    passwordHash,
    role: 'admin',
  });

  // 3 Barber Owners
  const owners = await UserModel.insertMany([
    {
      name: 'Amir Khan',
      email: 'amir@cliftoncuts.pk',
      phone: '+92 300 1112233',
      passwordHash,
      role: 'barber',
    },
    {
      name: 'Bilal Siddiqui',
      email: 'bilal@dhagrooming.pk',
      phone: '+92 321 4445566',
      passwordHash,
      role: 'barber',
    },
    {
      name: 'Hamza Tariq',
      email: 'hamza@gulshanblades.pk',
      phone: '+92 333 7778899',
      passwordHash,
      role: 'barber',
    },
  ]);

  // 5 Customers
  const customers = await UserModel.insertMany([
    { name: 'Zain Ali', email: 'zain@example.com', phone: '+92 301 2345671', passwordHash, role: 'customer' },
    { name: 'Usman Raza', email: 'usman@example.com', phone: '+92 302 2345672', passwordHash, role: 'customer' },
    { name: 'Saad Mahmood', email: 'saad@example.com', phone: '+92 303 2345673', passwordHash, role: 'customer' },
    { name: 'Daniyal Sheikh', email: 'daniyal@example.com', phone: '+92 304 2345674', passwordHash, role: 'customer' },
    { name: 'Farhan Ahmed', email: 'farhan@example.com', phone: '+92 305 2345675', passwordHash, role: 'customer' },
  ]);

  // 3 Barber Shops in Karachi, Pakistan (GeoJSON [lng, lat])
  const shops = await BarberShopModel.insertMany([
    {
      ownerId: owners[0]._id,
      shopName: 'Clifton Crown Barber Lounge',
      description: 'Luxury skin fades, hot-towel straight-razor shaves, and executive grooming in Clifton.',
      address: 'Block 5, Clifton, Karachi, Pakistan',
      location: { type: 'Point', coordinates: [67.0304, 24.8138] },
      phone: '+92 300 1112233',
      timezone: 'Asia/Karachi',
      workingHours: defaultWorkingHours(),
      gallery: [
        'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=1000',
        'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=1000',
      ],
      ratingAvg: 4.9,
      ratingCount: 2,
      isVerified: true,
      isActive: true,
    },
    {
      ownerId: owners[1]._id,
      shopName: 'DHA Phase 6 Gentleman Studio',
      description: 'Modern scissor cuts, precision beard sculpting, and charcoal facials in Bukhari Commercial.',
      address: 'Lane 4, Bukhari Commercial, DHA Phase 6, Karachi, Pakistan',
      location: { type: 'Point', coordinates: [67.0645, 24.7937] },
      phone: '+92 321 4445566',
      timezone: 'Asia/Karachi',
      workingHours: defaultWorkingHours(),
      gallery: [
        'https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=1000',
        'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=1000',
      ],
      ratingAvg: 4.8,
      ratingCount: 1,
      isVerified: true,
      isActive: true,
    },
    {
      ownerId: owners[2]._id,
      shopName: 'Gulshan Classic Blades',
      description: 'Neighborhood favorite for sharp fades, traditional beard trims, and express grooming.',
      address: 'Block 13-D, Gulshan-e-Iqbal, Karachi, Pakistan',
      location: { type: 'Point', coordinates: [67.0822, 24.918] },
      phone: '+92 333 7778899',
      timezone: 'Asia/Karachi',
      workingHours: defaultWorkingHours(),
      gallery: [
        'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=1000',
      ],
      ratingAvg: 4.7,
      ratingCount: 1,
      isVerified: false,
      isActive: true,
    },
  ]);

  // Services per shop
  const services = await ServiceModel.insertMany([
    { shopId: shops[0]._id, name: 'Executive Skin Fade', category: 'haircut', price: 1500, durationMin: 45, description: 'Precision fade with wash & styling' },
    { shopId: shops[0]._id, name: 'Royal Hot Towel Shave', category: 'shave', price: 1000, durationMin: 30, description: 'Straight-razor shave with steam towel' },
    { shopId: shops[0]._id, name: 'Beard Sculpt & Lineup', category: 'beard', price: 800, durationMin: 20, description: 'Clean razor line-up and beard oil' },

    { shopId: shops[1]._id, name: 'Signature Scissor Cut', category: 'haircut', price: 1800, durationMin: 45, description: 'Tailored scissor cut and blow-dry' },
    { shopId: shops[1]._id, name: 'Charcoal Detox Facial', category: 'facial', price: 2200, durationMin: 40, description: 'Deep pore cleansing facial' },
    { shopId: shops[1]._id, name: 'Beard Trim & Steam', category: 'beard', price: 900, durationMin: 25, description: 'Shaping with hot steam' },

    { shopId: shops[2]._id, name: 'Classic Haircut', category: 'haircut', price: 900, durationMin: 30, description: 'Clean everyday haircut' },
    { shopId: shops[2]._id, name: 'Express Beard Trim', category: 'beard', price: 500, durationMin: 20, description: 'Quick sharp beard trim' },
  ]);

  // Employee Barbers (3-4 per shop)
  await StaffBarberModel.insertMany([
    { shopId: shops[0]._id, name: 'Kamran Baloch', specialty: 'Master Skin Fades & Razor Lineups', experienceYears: 8, bio: 'Precision fade specialist.' },
    { shopId: shops[0]._id, name: 'Salman Shah', specialty: 'Beard Sculpting & Hot Towel Shaves', experienceYears: 6, bio: 'Classic gentleman grooming.' },
    { shopId: shops[0]._id, name: 'Rizwan Ali', specialty: 'Scissor Cuts & Texture Styling', experienceYears: 5, bio: 'Modern editorial haircuts.' },
    { shopId: shops[0]._id, name: 'Tariq Mehmood', specialty: 'Executive Facial & Grooming', experienceYears: 7, bio: 'Complete VIP grooming.' },

    { shopId: shops[1]._id, name: 'Bilal Siddiqui', specialty: 'Signature Scissor Cuts', experienceYears: 9, bio: 'Founder & lead stylist.' },
    { shopId: shops[1]._id, name: 'Faisal Qureshi', specialty: 'Taper Fades & Beard Art', experienceYears: 4, bio: 'Clean sharp blends.' },
    { shopId: shops[1]._id, name: 'Ahsan Raza', specialty: 'Charcoal Facials & Shaves', experienceYears: 5, bio: 'Skincare & steam shaves.' },

    { shopId: shops[2]._id, name: 'Hamza Tariq', specialty: 'Classic & Modern Cuts', experienceYears: 6, bio: 'Fast, clean everyday cuts.' },
    { shopId: shops[2]._id, name: 'Waqas Ahmed', specialty: 'Beard Trim & Styling', experienceYears: 4, bio: 'Sharp beard detailing.' },
  ]);

  // Sample completed & upcoming bookings
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);

  const completedBooking1 = await BookingModel.create({
    customerId: customers[0]._id,
    customerName: customers[0].name,
    customerEmail: customers[0].email,
    customerPhone: customers[0].phone || '+92 301 2345671',
    shopId: shops[0]._id,
    serviceIds: [services[0]._id],
    startTime: yesterday,
    endTime: new Date(yesterday.getTime() + 45 * 60000),
    status: 'completed',
    totalPrice: 1500,
    paymentStatus: 'paid',
  });

  const completedBooking2 = await BookingModel.create({
    customerId: customers[1]._id,
    customerName: customers[1].name,
    customerEmail: customers[1].email,
    customerPhone: customers[1].phone || '+92 302 2345672',
    shopId: shops[0]._id,
    serviceIds: [services[1]._id],
    startTime: new Date(yesterday.getTime() + 2 * 60 * 60000),
    endTime: new Date(yesterday.getTime() + 2.5 * 60 * 60000),
    status: 'completed',
    totalPrice: 1000,
    paymentStatus: 'paid',
  });

  await BookingModel.create({
    customerId: customers[2]._id,
    customerName: customers[2].name,
    customerEmail: customers[2].email,
    customerPhone: customers[2].phone || '+92 303 2345673',
    shopId: shops[1]._id,
    serviceIds: [services[3]._id],
    startTime: tomorrow,
    endTime: new Date(tomorrow.getTime() + 45 * 60000),
    status: 'confirmed',
    totalPrice: 1800,
    paymentStatus: 'unpaid',
  });

  // Sample reviews
  await ReviewModel.insertMany([
    {
      bookingId: completedBooking1._id,
      customerId: customers[0]._id,
      shopId: shops[0]._id,
      rating: 5,
      comment: 'Best skin fade in Clifton. Super clean studio and on-time appointment!',
    },
    {
      bookingId: completedBooking2._id,
      customerId: customers[1]._id,
      shopId: shops[0]._id,
      rating: 5,
      comment: 'Hot towel shave was top notch. Will definitely book again.',
    },
  ]);

  // Promo offers
  const now = new Date();
  const nextYear = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
  await OfferModel.insertMany([
    {
      shopId: null,
      code: 'WELCOME15',
      type: 'percent',
      value: 15,
      validFrom: now,
      validTo: nextYear,
      usageLimit: 500,
      usedCount: 0,
      isActive: true,
    },
    {
      shopId: shops[0]._id,
      code: 'CLIFTON200',
      type: 'flat',
      value: 200,
      validFrom: now,
      validTo: nextYear,
      usageLimit: 100,
      usedCount: 0,
      isActive: true,
    },
  ]);

  console.log('Seed complete! Demo password for all seeded users: Password123!');
  await disconnectDB();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
