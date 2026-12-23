require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

const provisionAdmin = async () => {
  const name = process.env.ADMIN_NAME;
  const email = process.env.ADMIN_EMAIL;
  const phone = process.env.ADMIN_PHONE;
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !email || !phone || !password) {
    console.error(
      'Missing required environment variables: ADMIN_NAME, ADMIN_EMAIL, ADMIN_PHONE, ADMIN_PASSWORD'
    );
    process.exit(1);
  }

  if (password.length < 8) {
    console.error('ADMIN_PASSWORD must be at least 8 characters long.');
    process.exit(1);
  }

  try {
    await connectDB();

    const normalizedEmail = email.toLowerCase().trim();
    let admin = await User.findOne({ email: normalizedEmail }).select('+password');

    if (admin) {
      admin.name = name.trim();
      admin.phone = phone.trim();
      admin.role = 'admin';
      admin.isActive = true;
      admin.password = password;
      await admin.save();
      console.log(`Updated existing admin user: ${admin.email}`);
    } else {
      admin = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        phone: phone.trim(),
        password,
        role: 'admin',
        isActive: true,
      });
      console.log(`Provisioned new admin user: ${admin.email}`);
    }

    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('Admin provisioning failed:', err.message);
    process.exit(1);
  }
};

provisionAdmin();
