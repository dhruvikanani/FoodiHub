import mongoose from 'mongoose';

const restaurantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    logo: { type: String, default: '' },
    coverImage: { type: String, default: '' },
    cuisine: [{ type: String }],
    category: { type: String },
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      coordinates: { lat: Number, lng: Number },
    },
    phone: String,
    email: String,
    rating: { type: Number, default: 0, min: 0, max: 5 },
    totalReviews: { type: Number, default: 0 },
    deliveryTime: { type: String, default: '30-40 min' },
    deliveryFee: { type: Number, default: 40 },
    minOrder: { type: Number, default: 99 },
    isOpen: { type: Boolean, default: true },
    isApproved: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },
    openingHours: {
      monday: { open: String, close: String },
      tuesday: { open: String, close: String },
      wednesday: { open: String, close: String },
      thursday: { open: String, close: String },
      friday: { open: String, close: String },
      saturday: { open: String, close: String },
      sunday: { open: String, close: String },
    },
    tags: [String],
    totalOrders: { type: Number, default: 0 },
    revenue: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const Restaurant = mongoose.model('Restaurant', restaurantSchema);
export default Restaurant;
