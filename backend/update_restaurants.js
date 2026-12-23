import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/foodiehub_pro';

const restaurantSchema = new mongoose.Schema({
  name: String,
  coverImage: String,
  logo: String,
}, { strict: false });

const Restaurant = mongoose.model('Restaurant', restaurantSchema);

const pizzaCoverImages = [
  'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1200', // Pizza banner 1
  'https://images.unsplash.com/photo-1590947132387-155cc02f3212?w=1200', // Pizza banner 2
  'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1200'  // Pizza banner 3
];

const pizzaLogos = [
  'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=400',
  'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400',
  'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400'
];

async function updateRestaurants() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const restaurants = await Restaurant.find({ name: { $regex: /pizza/i } });
    console.log(`Found ${restaurants.length} pizza restaurants.`);

    for (let i = 0; i < restaurants.length; i++) {
      restaurants[i].coverImage = pizzaCoverImages[i % pizzaCoverImages.length];
      restaurants[i].logo = pizzaLogos[i % pizzaLogos.length];
      await restaurants[i].save();
      console.log(`Updated images for: ${restaurants[i].name}`);
    }

    console.log('Done updating restaurants!');
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

updateRestaurants();
