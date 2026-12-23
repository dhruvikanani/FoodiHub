import mongoose from 'mongoose';
import User from './models/User.js';

mongoose.connect('mongodb://localhost:27017/foodiehub-pro').then(async () => {
  await User.deleteMany({
    email: { $in: ['rider2@foodiehub.com', 'rider3@foodiehub.com', 'delivery2@foodiehub.com', 'delivery3@foodiehub.com'] }
  });

  await User.create([
    {
      name: 'Delivery 2',
      email: 'delivery2@foodiehub.com',
      password: 'delivery2',
      role: 'delivery',
      phone: '9876543211',
      deliveryProfile: { isApproved: true, vehicleType: 'bike' }
    },
    {
      name: 'Delivery 3',
      email: 'delivery3@foodiehub.com',
      password: 'delivery3',
      role: 'delivery',
      phone: '9876543212',
      deliveryProfile: { isApproved: true, vehicleType: 'bike' }
    }
  ]);

  console.log('Fixed delivery partners');
  process.exit(0);
});
