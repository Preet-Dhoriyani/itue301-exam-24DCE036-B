require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

const SEED_DOCTORS = [
  {
    name: 'Dr. Ananya Mehta',
    specialization: 'Cardiology',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Rohan Shah',
    specialization: 'Dermatology',
    consultationFee: 450,
    isAvailable: true,
  },
  {
    name: 'Dr. Vikram Nair',
    specialization: 'Pediatrics',
    consultationFee: 400,
    isAvailable: true,
  },
  {
    name: 'Dr. Kavita Desai',
    specialization: 'Orthopedics',
    consultationFee: 600,
    isAvailable: false,
  },
];

async function seedDatabase() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is missing in .env');
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    for (const docData of SEED_DOCTORS) {
      await Doctor.findOneAndUpdate(
        { name: docData.name },
        docData,
        { upsert: true, new: true, runValidators: true }
      );
    }
    console.log(`Seeded ${SEED_DOCTORS.length} doctors (including 1 unavailable doctor).`);

    const defaultPasswordHash = await bcrypt.hash('Password@123', 10);

    await User.findOneAndUpdate(
      { email: 'doctor@medislot.com' },
      {
        name: 'Dr. Ananya Mehta',
        email: 'doctor@medislot.com',
        password: defaultPasswordHash,
        phone: '9876543211',
        role: 'doctor',
      },
      { upsert: true, new: true, runValidators: true }
    );

    await User.findOneAndUpdate(
      { email: 'patient@medislot.com' },
      {
        name: 'Aarav Patel',
        email: 'patient@medislot.com',
        password: defaultPasswordHash,
        phone: '9876543210',
        role: 'patient',
      },
      { upsert: true, new: true, runValidators: true }
    );

    await User.findOneAndUpdate(
      { email: 'admin@medislot.com' },
      {
        name: 'Clinic Admin',
        email: 'admin@medislot.com',
        password: defaultPasswordHash,
        phone: '9876543212',
        role: 'admin',
      },
      { upsert: true, new: true, runValidators: true }
    );

    console.log('Seeded doctor account: doctor@medislot.com / Password@123 (role: doctor)');
    console.log('Seeded patient account: patient@medislot.com / Password@123 (role: patient)');
    console.log('Seeded admin account: admin@medislot.com / Password@123 (role: admin)');
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err.message);
    process.exit(1);
  }
}

seedDatabase();
