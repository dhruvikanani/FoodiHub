import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import User from '../models/User.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

const deliveryPartners = [
  { name: 'Ramesh Kumar', email: 'ramesh@foodiehub.com', phone: '9876543211', vehicleNumber: 'GJ01 AB 1111' },
  { name: 'Suresh Patel', email: 'suresh@foodiehub.com', phone: '9876543212', vehicleNumber: 'GJ01 BC 2222' },
  { name: 'Abdul Khan', email: 'abdul@foodiehub.com', phone: '9876543213', vehicleNumber: 'GJ01 CD 3333' },
  { name: 'Vikram Singh', email: 'vikram@foodiehub.com', phone: '9876543214', vehicleNumber: 'GJ01 DE 4444' },
  { name: 'Rahul Sharma', email: 'rahul@foodiehub.com', phone: '9876543215', vehicleNumber: 'GJ01 EF 5555' }
];

async function addDrivers() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    let addedCount = 0;
    for (const driver of deliveryPartners) {
      const exists = await User.findOne({ email: driver.email });
      if (!exists) {
        await User.create({
          name: driver.name,
          email: driver.email,
          password: 'delivery123',
          role: 'delivery',
          phone: driver.phone,
          isVerified: true,
          deliveryProfile: {
            vehicleType: 'bike',
            vehicleNumber: driver.vehicleNumber,
            isAvailable: true,
          }
        });
        addedCount++;
      }
    }
    
    console.log(`✅ Successfully added ${addedCount} new delivery partners!`);
    process.exit(0);
  } catch (error) {
    console.error('Error adding drivers:', error);
    process.exit(1);
  }
}

addDrivers();
