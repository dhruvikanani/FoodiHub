import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/foodiehub_pro';

const foodSchema = new mongoose.Schema({
  name: String,
  category: String,
  image: String,
}, { strict: false });

const Food = mongoose.model('Food', foodSchema);

const pizzaImages = [
  'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800', // Margherita
  'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=800', // Pepperoni
  'https://images.unsplash.com/photo-1585238342024-78d387f4a707?w=800', // Veggie
  'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800', // Rustic/Mushroom
  'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800', // Gourmet
  'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=800', // Neapolitan
  'https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?w=800', // Simple cheese
  'https://images.unsplash.com/photo-1544982503-9f984c14501a?w=800', // Slice
  'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=800', // Detailed
  'https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=800'  // Extra
];

async function updatePizzas() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const pizzas = await Food.find({
      $or: [
        { category: { $regex: /pizza/i } },
        { name: { $regex: /pizza/i } }
      ]
    });

    console.log(`Found ${pizzas.length} pizzas.`);

    for (let i = 0; i < pizzas.length; i++) {
      const img = pizzaImages[i % pizzaImages.length];
      pizzas[i].image = img;
      await pizzas[i].save();
      console.log(`Updated image for: ${pizzas[i].name}`);
    }

    console.log('Done!');
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

updatePizzas();
