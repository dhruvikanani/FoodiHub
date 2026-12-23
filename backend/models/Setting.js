import mongoose from 'mongoose';

const settingSchema = new mongoose.Schema(
  {
    platformName: { type: String, default: 'FoodiHub' },
    supportEmail: { type: String, default: 'support@foodiehub.com' },
    defaultDeliveryFee: { type: Number, default: 40 },
    restaurantCommission: { type: Number, default: 15 },
    deliveryCommission: { type: Number, default: 80 },
  },
  { timestamps: true }
);

const Setting = mongoose.model('Setting', settingSchema);
export default Setting;
