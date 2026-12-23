import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import Restaurant from '../models/Restaurant.js';
import Food from '../models/Food.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

const extraFoods = [
  {
    restaurantName: "Burger King",
    category: "Burger",
    items: [
      { name: "Whopper Burger", desc: "Signature flame-grilled beef/veg patty", price: 149, isVeg: false, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400" },
      { name: "Crispy Veg Burger", desc: "Our best-selling crispy veg patty", price: 70, isVeg: true, image: "https://images.unsplash.com/photo-1586816001966-79b736744398?w=400" },
      { name: "Chicken Royale", desc: "Premium chicken breast fillet", price: 179, isVeg: false, image: "https://images.unsplash.com/photo-1615719413546-198b25453f85?w=400" },
      { name: "BK Veggie Combo", desc: "Veg burger with fries and coke", price: 249, isVeg: true, image: "https://images.unsplash.com/photo-1594212691516-436f522301c1?w=400" },
    ]
  },
  {
    restaurantName: "McDonald's",
    category: "Burger",
    items: [
      { name: "McAloo Tikki", desc: "Classic Indian potato patty burger", price: 59, isVeg: true, image: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=400" },
      { name: "McSpicy Chicken", desc: "Spicy chicken patty with creamy sauce", price: 169, isVeg: false, image: "https://images.unsplash.com/photo-1615719413546-198b25453f85?w=400" },
      { name: "French Fries (L)", desc: "World famous crispy french fries", price: 119, isVeg: true, image: "https://images.unsplash.com/photo-1576107232684-1279f390859f?w=400" },
      { name: "Chicken McNuggets (9pc)", desc: "Tender, juicy chicken nuggets", price: 199, isVeg: false, image: "https://images.unsplash.com/photo-1562967914-608f82629710?w=400" },
    ]
  },
  {
    restaurantName: "Domino's Pizza",
    category: "Pizza",
    items: [
      { name: "Margherita Pizza", desc: "Classic delight with 100% real mozzarella cheese", price: 149, isVeg: true, image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400" },
      { name: "Farmhouse Pizza", desc: "Onion, capsicum, tomato & grilled mushroom", price: 299, isVeg: true, image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?w=400" },
      { name: "Pepperoni Pizza", desc: "Double pepperoni and extra cheese", price: 399, isVeg: false, image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400" },
      { name: "Choco Lava Cake", desc: "Chocolate lovers delight", price: 109, isVeg: true, image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400" },
    ]
  },
  {
    restaurantName: "Starbucks",
    category: "Cafe",
    items: [
      { name: "Java Chip Frappuccino", desc: "Mocha sauce, Frappuccino chips, coffee and milk", price: 299, isVeg: true, image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=400" },
      { name: "Caramel Macchiato", desc: "Freshly steamed milk with vanilla-flavored syrup", price: 249, isVeg: true, image: "https://images.unsplash.com/photo-1497935586351-b67a49e012bf?w=400" },
      { name: "Blueberry Muffin", desc: "Soft muffin loaded with blueberries", price: 189, isVeg: true, image: "https://images.unsplash.com/photo-1607958996333-41aef7caefaa?w=400" },
    ]
  }
];

async function seedExtraFood() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    let totalAdded = 0;

    for (const group of extraFoods) {
      const restaurant = await Restaurant.findOne({ name: group.restaurantName });
      if (restaurant) {
        for (const item of group.items) {
          // Check if already exists to avoid duplicates
          const exists = await Food.findOne({ restaurant: restaurant._id, name: item.name });
          if (!exists) {
            await Food.create({
              name: item.name,
              description: item.desc,
              restaurant: restaurant._id,
              category: group.category,
              price: item.price,
              image: item.image,
              isVeg: item.isVeg,
              isFeatured: true,
              isTrending: Math.random() > 0.5
            });
            totalAdded++;
          }
        }
      }
    }

    console.log(`✅ Successfully added ${totalAdded} realistic food items!`);
    process.exit(0);
  } catch (error) {
    console.error('Error adding extra food:', error);
    process.exit(1);
  }
}

seedExtraFood();
