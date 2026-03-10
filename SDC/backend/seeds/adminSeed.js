import mongoose from 'mongoose';
import User from '../models/User.js';
import env from '../config/env.js';

const seedAdmin = async () => {
  try {
    await mongoose.connect(env.MONGO_URI);
    console.log('MongoDB connected for seeding...');

    const existing = await User.findOne({ email: 'admin@sdc.com' });
    if (existing) {
      console.log('Admin user already exists. Skipping seed.');
      process.exit(0);
    }

    await User.create({
      name: 'SDC Admin',
      email: 'admin@sdc.com',
      password: 'admin123',
      role: 'superadmin',
    });

    console.log('Admin user created successfully!');
    console.log('  Email:    admin@sdc.com');
    console.log('  Password: admin123');
    console.log('  ⚠️  Change this password after first login!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error.message);
    process.exit(1);
  }
};

seedAdmin();
