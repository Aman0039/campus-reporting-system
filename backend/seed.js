// Run this once (npm run seed) to create a default Admin account
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

async function seedAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const existingAdmin = await User.findOne({ email: 'admin@kuk.ac.in' });
    if (existingAdmin) {
      console.log('Admin account already exists. Email: admin@kuk.ac.in');
      process.exit(0);
    }

    const hashedPassword = await bcrypt.hash('Admin@123', 10);

    const admin = new User({
      name: 'Campus Administrator',
      email: 'admin@kuk.ac.in',
      password: hashedPassword,
      role: 'admin',
      department: 'Administration'
    });

    await admin.save();
    console.log('Default admin created successfully!');
    console.log('Email: admin@kuk.ac.in');
    console.log('Password: Admin@123');
    console.log('IMPORTANT: Please change this password after first login.');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding admin:', error.message);
    process.exit(1);
  }
}

seedAdmin();
