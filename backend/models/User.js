import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const addressSchema = new mongoose.Schema({
  label: { type: String, default: 'Home' },
  street: String,
  city: String,
  state: String,
  zipCode: String,
  country: { type: String, default: 'India' },
  coordinates: {
    lat: Number,
    lng: Number,
  },
  isDefault: { type: Boolean, default: false },
});

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      minlength: 6,
      select: false,
    },
    phone: { type: String, trim: true },
    avatar: { type: String, default: '' },
    role: {
      type: String,
      enum: ['customer', 'restaurant', 'delivery', 'admin'],
      default: 'customer',
    },
    googleId: String,
    isVerified: { type: Boolean, default: false },
    otp: String,
    otpExpire: Date,
    resetPasswordToken: String,
    resetPasswordExpire: Date,
    addresses: [addressSchema],
    wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Food' }],
    loyaltyPoints: { type: Number, default: 0 },
    language: { type: String, default: 'en' },
    isActive: { type: Boolean, default: true },
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant' },
    deliveryProfile: {
      vehicleType: { type: String, enum: ['bike', 'scooter', 'bicycle'], default: 'bike' },
      licenseNumber: String,
      isAvailable: { type: Boolean, default: false },
      currentLocation: {
        lat: Number,
        lng: Number,
        updatedAt: Date,
      },
      earnings: { type: Number, default: 0 },
      totalDeliveries: { type: Number, default: 0 },
      rating: { type: Number, default: 5 },
      isApproved: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);
export default User;
