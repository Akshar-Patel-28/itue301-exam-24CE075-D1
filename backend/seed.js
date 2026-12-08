require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const Customer = require('./models/Customer');
const Hub = require('./models/Hub');
const Parcel = require('./models/Parcel');

const seedDatabase = async () => {
  try {
    await connectDB();

    // Clear existing records so seeding is repeatable
    await Promise.all([
      Parcel.deleteMany({}),
      Hub.deleteMany({}),
      Customer.deleteMany({}),
    ]);

    // Ensure schema indexes are created
    await Promise.all([Customer.syncIndexes(), Hub.syncIndexes(), Parcel.syncIndexes()]);

    // Seed 4 hubs (including one non-operational hub as required by Task 4)
    const hubs = await Hub.insertMany([
      {
        name: 'Ahmedabad Central Hub',
        city: 'Ahmedabad',
        pincode: '380001',
        isOperational: true,
      },
      {
        name: 'Surat Express Hub',
        city: 'Surat',
        pincode: '395003',
        isOperational: true,
      },
      {
        name: 'Vadodara Maintenance Hub',
        city: 'Vadodara',
        pincode: '390001',
        isOperational: false,
      },
      {
        name: 'Rajkot Regional Hub',
        city: 'Rajkot',
        pincode: '360001',
        isOperational: true,
      },
    ]);

    const hashedAgentPassword = await bcrypt.hash('Agent@123', 10);

    // Create the delivery agent directly in MongoDB (register endpoint forces role: 'customer')
    const agent = await Customer.create({
      name: 'Rohan Delivery Agent',
      email: 'agent@swiftparcel.in',
      password: hashedAgentPassword,
      phone: '9876500001',
      role: 'agent',
    });

    console.log('Seed completed successfully:');
    console.log(`- Hubs inserted: ${hubs.length} (1 non-operational: ${hubs[2].name})`);
    console.log(`- Agent login: agent@swiftparcel.in / Agent@123 (role: ${agent.role})`);
    console.log('- Customers & Parcels start clean (register & book via API/UI)');
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedDatabase();
