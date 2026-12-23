import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import User from '../models/User.js';
import Restaurant from '../models/Restaurant.js';
import Food from '../models/Food.js';
import Order from '../models/Order.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

async function addDummyOrders() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Get the first restaurant (Tea Post)
    const restaurant = await Restaurant.findOne({ name: 'Tea Post' });
    if (!restaurant) throw new Error('Restaurant not found');

    const customer = await User.findOne({ email: 'customer@foodiehub.com' });
    if (!customer) throw new Error('Customer not found');

    const foods = await Food.find({ restaurant: restaurant._id }).limit(3);
    
    const statuses = ['confirmed', 'preparing', 'packed'];
    
    for (let i = 0; i < statuses.length; i++) {
      const food = foods[i];
      const quantity = Math.floor(Math.random() * 3) + 1;
      const price = food.discountPrice || food.price;
      const subtotal = price * quantity;
      const deliveryFee = 40;
      const tax = Math.round(subtotal * 0.05);
      const total = subtotal + deliveryFee + tax;

      await Order.create({
        customer: customer._id,
        restaurant: restaurant._id,
        items: [{
          food: food._id,
          name: food.name,
          price: price,
          quantity: quantity,
          image: food.image
        }],
        subtotal,
        deliveryFee,
        tax,
        total,
        paymentMethod: 'cod',
        status: statuses[i],
        deliveryAddress: {
          street: '123 Fake Street',
          city: 'Ahmedabad',
          state: 'Gujarat',
          zipCode: '380001'
        },
        statusHistory: [{ status: statuses[i], note: `Simulated order ${statuses[i]}` }]
      });
    }
    
    console.log('✅ Successfully added 3 dummy orders for Tea Post!');
    process.exit(0);
  } catch (error) {
    console.error('Error adding dummy orders:', error);
    process.exit(1);
  }
}

addDummyOrders();
