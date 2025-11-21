// app/seeder/adminSeeder.js
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

const MONGO_URI = process.env.MONGO_URI;

async function seedAdmin() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ MongoDB Connected');

    const adminEmail = "instituteadmin@yopmail.com";

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (existingAdmin) {
      console.log('⚠️ Admin already exists:', adminEmail);
      process.exit(0);
    }

    // Create new admin
    const passwordHash = await bcrypt.hash("instituteadmin1234", 10);

    const admin = await User.create({
      name: "Super Admin",
      email: adminEmail,
      passwordHash,
      role: "admin",
      isEmailVerified: true
    });

    console.log("✅ Admin created successfully!");
    console.log("📧 Email:", adminEmail);
    console.log("🔑 Password: instituteadmin1234");
    process.exit(0);

  } catch (error) {
    console.error("❌ Error seeding admin:", error);
    process.exit(1);
  }
}

seedAdmin();
