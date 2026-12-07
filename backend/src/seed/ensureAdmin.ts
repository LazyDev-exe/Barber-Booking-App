import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB } from '../config/db';
import { UserModel } from '../modules/users/user.model';

export async function ensureSuperAdmin() {
  const email = (process.env.SUPER_ADMIN_EMAIL || 'admin@barberhub.pk').trim().toLowerCase();
  const password = process.env.SUPER_ADMIN_PASSWORD || 'Password123!';

  const existing = await UserModel.findOne({ email });
  if (existing) {
    if (existing.role !== 'admin') {
      existing.role = 'admin';
      await existing.save();
    }
    return { email, created: false };
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await UserModel.create({
    name: 'Super Admin',
    email,
    phone: '+92 300 0000001',
    passwordHash,
    role: 'admin',
  });
  return { email, created: true };
}

if (require.main === module) {
  connectDB()
    .then(() => ensureSuperAdmin())
    .then((res) => {
      console.log(
        res.created
          ? `Super Admin created: ${res.email}`
          : `Super Admin already exists: ${res.email}`,
      );
      return disconnectDB();
    })
    .catch((err) => {
      console.error('Failed to ensure Super Admin:', err.message || err);
      process.exit(1);
    });
}
