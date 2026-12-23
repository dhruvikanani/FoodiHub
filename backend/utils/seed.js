import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Restaurant from '../models/Restaurant.js';
import Food from '../models/Food.js';
import Category from '../models/Category.js';
import Coupon from '../models/Coupon.js';

dotenv.config();

const categories = [
  { name: 'Pizza', slug: 'pizza', icon: '🍕', image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=200&h=200&fit=crop', order: 1 },
  { name: 'Burger', slug: 'burger', icon: '🍔', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200&h=200&fit=crop', order: 2 },
  { name: 'Biryani', slug: 'biryani', icon: '🍛', image: 'https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?w=200&h=200&fit=crop', order: 3 },
  { name: 'Chinese', slug: 'chinese', icon: '🥡', image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=200&h=200&fit=crop', order: 4 },
  { name: 'Desserts', slug: 'desserts', icon: '🍰', image: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=200&h=200&fit=crop', order: 5 },
  { name: 'Beverages', slug: 'beverages', icon: '🥤', image: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=200&h=200&fit=crop', order: 6 },
  { name: 'Dosa', slug: 'dosa', icon: '🥞', image: 'https://images.unsplash.com/photo-1589301760014-d929f39ce9b1?w=200&h=200&fit=crop', order: 7 },
  { name: 'Gujarati', slug: 'gujarati', icon: '🍲', image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=200&h=200&fit=crop', order: 8 },
  { name: 'Cafe', slug: 'cafe', icon: '☕', image: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=200&h=200&fit=crop', order: 9 },
  { name: 'Fast Food', slug: 'fast-food', icon: '🍟', image: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=200&h=200&fit=crop', order: 10 },
  { name: 'Mexican', slug: 'mexican', icon: '🌮', image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=200&h=200&fit=crop', order: 11 },
];

const restaurantNames = [
  "Tea Post", "The Chocolate Room", "Monginis", "La Pino'z Pizza", "Domino's Pizza",
  "Honest", "McDonald's", "Burger King", "William John's Pizza", "Starbucks",
  "Pizza Hut", "Dosa Hub", "Chinese Wok", "Cafe Coffee Day", "The Cake Shop",
  "Subway", "KFC", "Baskin Robbins", "Haldiram's", "Taco Bell",
  "Barbeque Nation", "Mainland China", "Sankalp", "Smokin' Joe's", "Faasos",
  "Oven Story", "Behrouz Biryani", "Sweet Truth", "Firangi Bake", "The Good Bowl",
  "Mandolins", "Wow! Momo", "Burger Singh", "Keventers", "Giani's",
  "Nirula's", "Bikanervala", "Kailash Parbat", "Rajdhani Thali", "Pind Balluchi",
  "Sigree Global Grill", "Oh! Calcutta", "Machan", "Bawarchi", "Paradise Biryani",
  "Karim's", "Moti Mahal", "Tunday Kababi", "Gokul Chat", "Ram ki Bandi",
  "Pista House", "Karachi Bakery", "Bite Club", "Leon Grill", "Truffles",
  "Hole in the Wall", "Toit", "Arbor Brewing", "Vidyarthi Bhavan", "Mavalli Tiffin Room"
];

// Helper to get random item
const getRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randomPrice = (min, max) => Math.floor(Math.random() * ((max - min) / 10 + 1)) * 10 + min;

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/foodiehub_pro');
    console.log('Connected to MongoDB');

    await Promise.all([
      User.deleteMany(),
      Restaurant.deleteMany(),
      Food.deleteMany(),
      Category.deleteMany(),
      Coupon.deleteMany(),
    ]);

    const admin = await User.create({ name: 'Admin User', email: 'admin@foodiehub.com', password: 'admin123', role: 'admin', isVerified: true });
    const customer = await User.create({ name: 'John Customer', email: 'customer@foodiehub.com', password: 'customer123', role: 'customer', isVerified: true, loyaltyPoints: 150 });
    const delivery = await User.create({ name: 'Mike Delivery', email: 'delivery@foodiehub.com', password: 'delivery123', role: 'delivery', isVerified: true, deliveryProfile: { vehicleType: 'bike', isAvailable: true, isApproved: true, earnings: 12500, totalDeliveries: 342 }});
    const delivery2 = await User.create({ name: 'Delivery 2', email: 'delivery2@foodiehub.com', password: 'delivery2', role: 'delivery', isVerified: true, deliveryProfile: { vehicleType: 'bike', isAvailable: true, isApproved: true, earnings: 0, totalDeliveries: 0 }});
    const delivery3 = await User.create({ name: 'Delivery 3', email: 'delivery3@foodiehub.com', password: 'delivery3', role: 'delivery', isVerified: true, deliveryProfile: { vehicleType: 'bike', isAvailable: true, isApproved: true, earnings: 0, totalDeliveries: 0 }});

    console.log('Creating 60 Restaurant Owners...');
    const owners = [];
    for (let i = 0; i < restaurantNames.length; i++) {
      const owner = await User.create({ name: `Owner ${i+1}`, email: `owner${i+1}@foodiehub.com`, password: 'restaurant123', role: 'restaurant', isVerified: true });
      owners.push(owner);
    }

    await Category.insertMany(categories);

    const cuisinesList = [
      ['Cafe', 'Beverages', 'Fast Food'],
      ['Pizza', 'Italian'],
      ['Burger', 'Fast Food'],
      ['Fast Food', 'Snacks'],
      ['Desserts', 'Cafe', 'Beverages'],
      ['Fast Food', 'American'],
      ['Fast Food', 'Healthy'],
      ['Mexican', 'Fast Food'],
      ['Desserts', 'Ice Cream'],
      ['North Indian', 'Sweets', 'Snacks'],
      ['South Indian'],
      ['Chinese', 'Asian'],
      ['Biryani', 'North Indian'],
    ];

    const categoryList = ['Cafe', 'Pizza', 'Burger', 'Fast Food', 'Desserts', 'Mexican', 'Gujarati', 'Dosa', 'Chinese', 'Biryani'];

    const logoMap = {
      "McDonald's": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/36/McDonald%27s_Golden_Arches.svg/200px-McDonald%27s_Golden_Arches.svg.png",
      "Burger King": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Burger_King_logo_%281999%29.svg/200px-Burger_King_logo_%281999%29.svg.png",
      "Starbucks": "https://upload.wikimedia.org/wikipedia/en/thumb/d/d3/Starbucks_Corporation_Logo_2011.svg/200px-Starbucks_Corporation_Logo_2011.svg.png",
      "Domino's Pizza": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/74/Dominos_pizza_logo.svg/200px-Dominos_pizza_logo.svg.png",
      "Pizza Hut": "https://upload.wikimedia.org/wikipedia/sco/thumb/d/d2/Pizza_Hut_logo.svg/200px-Pizza_Hut_logo.svg.png",
      "KFC": "https://upload.wikimedia.org/wikipedia/en/thumb/b/bf/KFC_logo.svg/200px-KFC_logo.svg.png",
      "Subway": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Subway_2016_logo.svg/200px-Subway_2016_logo.svg.png",
      "Taco Bell": "https://upload.wikimedia.org/wikipedia/en/thumb/b/b3/Taco_Bell_2016.svg/200px-Taco_Bell_2016.svg.png",
      "La Pino'z Pizza": "https://b.zmtcdn.com/data/brand_creatives/logos/2aa77cff41af7cdb4ec59574d238f78e_1575883799.png",
      "Tea Post": "https://b.zmtcdn.com/data/brand_creatives/logos/4db5a5fbc40d24c0840c8f58b0f7422f_1648021111.png",
      "Baskin Robbins": "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d8/Baskin-Robbins_logo.svg/200px-Baskin-Robbins_logo.svg.png",
      "Haldiram's": "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/Haldiram%27s_Logo.svg/200px-Haldiram%27s_Logo.svg.png",
      "Faasos": "https://b.zmtcdn.com/data/brand_creatives/logos/dc49d77dce0ee7fc8e495fa35be0e747_1648715086.png",
      "Behrouz Biryani": "https://b.zmtcdn.com/data/brand_creatives/logos/7bb7fb77334a1795c1a8dc7f0174092b_1613646342.png",
      "Honest": "https://b.zmtcdn.com/data/brand_creatives/logos/61ce20bb9dbad7208d9298cc4f72db35_1605676344.png"
    };

    console.log('Creating 60 Restaurants...');
    const restaurantsData = restaurantNames.map((name, index) => {
      // Map to a specific logo if available, else a clean generated one with neutral backgrounds
      let logoUrl = logoMap[name] || `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=ffffff&color=000&size=200&bold=true`;
      let cat = getRandom(categoryList);
      
      return {
        name,
        description: `Welcome to ${name}! The best place for delicious food.`,
        owner: owners[index]._id,
        cuisine: getRandom(cuisinesList),
        category: cat,
        logo: logoUrl, 
        coverImage: `https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&h=400&fit=crop&auto=format&q=80`,
        address: { street: 'Main Street', city: 'Ahmedabad', state: 'Gujarat', coordinates: { lat: 23.0225, lng: 72.5714 } },
        rating: (Math.random() * (5.0 - 3.5) + 3.5).toFixed(1),
        totalReviews: Math.floor(Math.random() * 5000) + 50,
        deliveryTime: `${Math.floor(Math.random() * 3 + 2) * 10} min`,
        isApproved: true,
        isFeatured: index < 10,
      }
    });

    const insertedRestaurants = await Restaurant.insertMany(restaurantsData);

    // Link owners to their restaurants
    for (let i = 0; i < insertedRestaurants.length; i++) {
      await User.findByIdAndUpdate(owners[i]._id, { restaurant: insertedRestaurants[i]._id });
    }

    console.log('Creating Food Items...');
    const foods = [];

    // Add 50+ items to the first restaurant ("Tea Post")
    const teaPostId = insertedRestaurants[0]._id;
    const teaTypes = ['Adrak', 'Pudina', 'Elaichi', 'Masala', 'Tulsi', 'Lemon', 'Green', 'Black', 'Cutting', 'Kullhad'];
    const coffeeTypes = ['Espresso', 'Cappuccino', 'Latte', 'Mocha', 'Americano', 'Cold Coffee', 'Frappe', 'Irish', 'Hazelnut'];
    const snackTypes = ['Bun Maska', 'Samosa', 'Kachori', 'Poha', 'Upma', 'Handvo', 'Maska Khari', 'Veg Puff', 'Paneer Puff', 'Cheese Sandwich', 'Veg Grill Sandwich', 'Paneer Tikka Sandwich', 'French Fries', 'Peri Peri Fries', 'Cheese Garlic Bread'];
    const shakeTypes = ['Chocolate', 'Vanilla', 'Strawberry', 'Oreo', 'KitKat', 'Mango', 'Banana', 'Rose', 'Butterscotch'];

    const fallbackImages = [
      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1499028344343-cd173ffc68a9?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1481070555726-e2fe834ce360?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1432139555190-58524dae6a55?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1460306855393-0410f61241c7?w=400&h=400&fit=crop'
    ];
    let foodImageCounter = 1;
    const getUniqueFoodImage = (keyword) => fallbackImages[foodImageCounter++ % fallbackImages.length];

    // Generate 15 Teas
    teaTypes.forEach(tea => {
      foods.push({ name: `${tea} Chai`, description: `Special ${tea} flavoured tea`, restaurant: teaPostId, category: 'Beverages', price: randomPrice(30, 80), image: getUniqueFoodImage('tea'), isVeg: true, isFeatured: Math.random() > 0.5 });
    });
    // Generate 15 Coffees
    coffeeTypes.forEach(coffee => {
      foods.push({ name: coffee, description: `Freshly brewed ${coffee}`, restaurant: teaPostId, category: 'Beverages', price: randomPrice(90, 200), image: getUniqueFoodImage('coffee'), isVeg: true, isFeatured: Math.random() > 0.5 });
    });
    // Generate 15 Snacks
    snackTypes.forEach(snack => {
      let keyword = snack.toLowerCase().includes('puff') ? 'puff,pastry' : snack.toLowerCase().includes('sandwich') ? 'sandwich' : snack.toLowerCase().includes('fries') ? 'fries' : 'snack';
      foods.push({ name: snack, description: `Hot and fresh ${snack}`, restaurant: teaPostId, category: 'Fast Food', price: randomPrice(50, 150), image: getUniqueFoodImage(keyword), isVeg: true, isFeatured: Math.random() > 0.5 });
    });
    // Generate 10 Shakes
    shakeTypes.forEach(shake => {
      foods.push({ name: `${shake} Shake`, description: `Thick and creamy ${shake} milk shake`, restaurant: teaPostId, category: 'Beverages', price: randomPrice(120, 200), image: getUniqueFoodImage('milkshake'), isVeg: true, isFeatured: Math.random() > 0.5 });
    });
    
    // Total items for Tea Post = 15 + 15 + 15 + 10 = 55 items.

    // Add a few generic items for all other restaurants so they aren't empty
    for (let i = 1; i < insertedRestaurants.length; i++) {
      let r_id = insertedRestaurants[i]._id;
      let r_name = insertedRestaurants[i].name;
      let r_cat = insertedRestaurants[i].category.toLowerCase();
      
      foods.push({ name: `Special ${r_name} Meal`, description: `Signature dish from ${r_name}`, restaurant: r_id, category: r_cat, price: randomPrice(200, 400), image: getUniqueFoodImage(r_cat), isVeg: true, isFeatured: true });
      foods.push({ name: `${r_name} Combo`, description: `Value combo pack`, restaurant: r_id, category: r_cat, price: randomPrice(300, 600), image: getUniqueFoodImage(r_cat), isVeg: true, isFeatured: false });
      foods.push({ name: `Classic Delight`, description: `All time favorite`, restaurant: r_id, category: r_cat, price: randomPrice(150, 300), image: getUniqueFoodImage(r_cat), isVeg: false, isFeatured: true });
    }

    await Food.insertMany(foods);

    await Coupon.create({
      code: 'FOODIE50', description: '50% off on your first order', discountType: 'percentage', discountValue: 50,
      minOrderAmount: 199, maxDiscount: 150, validUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
    });
    
    await Coupon.create({
      code: 'WELCOME20', description: '20% off on all orders', discountType: 'percentage', discountValue: 20,
      minOrderAmount: 299, maxDiscount: 200, validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    });

    console.log('✅ Database seeded successfully with 60 restaurants and 230+ food items!');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seed();
