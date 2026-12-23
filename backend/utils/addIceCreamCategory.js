import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import Restaurant from '../models/Restaurant.js';
import Food from '../models/Food.js';
import Category from '../models/Category.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

async function addIceCreamCategory() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Create Ice Cream Category
    const categoryExists = await Category.findOne({ name: 'Ice Cream' });
    if (!categoryExists) {
      await Category.create({ name: 'Ice Cream', slug: 'ice-cream', icon: '🍦', order: 12 });
      console.log('Ice Cream category created.');
    }

    // Use an existing restaurant, like Baskin Robbins or any dessert place
    let restaurant = await Restaurant.findOne({ name: 'Baskin Robbins' });
    if (!restaurant) {
      // Fallback
      restaurant = await Restaurant.findOne();
    }

    const items = [
      { name: "Vanilla Ice Cream", desc: "Classic rich vanilla", price: 90, image: "https://images.unsplash.com/photo-1570197781417-0a82375c9371?w=400" },
      { name: "Chocolate Ice Cream", desc: "Decadent dark chocolate", price: 120, image: "https://images.unsplash.com/photo-1558500693-01f654b05a76?w=400" },
      { name: "Cotton Candy Ice Cream", desc: "Pink and blue sweet candy flavor", price: 150, image: "https://images.unsplash.com/photo-1563805042-7684c8e9e1cb?w=400" },
      { name: "Mango Popsicle (Candy)", desc: "Fresh mango candy stick", price: 50, image: "https://images.unsplash.com/photo-1501443762994-82bd5dace89a?w=400" },
      { name: "Strawberry Sundae", desc: "Ice cream with strawberry syrup", price: 180, image: "https://images.unsplash.com/photo-1553177595-4de2bb0842b9?w=400" },
    ];

    let totalAdded = 0;
    for (const item of items) {
      const exists = await Food.findOne({ name: item.name, restaurant: restaurant._id });
      if (!exists) {
        await Food.create({
          name: item.name,
          description: item.desc,
          restaurant: restaurant._id,
          category: 'Ice Cream',
          price: item.price,
          image: item.image,
          isVeg: true,
          isFeatured: true,
          isTrending: true
        });
        totalAdded++;
      }
    }

    console.log(`✅ Successfully added ${totalAdded} Ice Cream & Candy items!`);
    process.exit(0);
  } catch (error) {
    console.error('Error adding Ice Cream category:', error);
    process.exit(1);
  }
}

addIceCreamCategory();
