import User from '../models/User.js';
import Restaurant from '../models/Restaurant.js';
import Order from '../models/Order.js';
import Category from '../models/Category.js';
import Coupon from '../models/Coupon.js';
import Notification from '../models/Notification.js';
import Setting from '../models/Setting.js';

export const getDashboardStats = async (req, res, next) => {
  try {
    const [totalUsers, totalRestaurants, totalOrders, totalDeliveryPartners] = await Promise.all([
      User.countDocuments({ role: 'customer' }),
      Restaurant.countDocuments({ isApproved: true }),
      Order.countDocuments(),
      User.countDocuments({ role: 'delivery', 'deliveryProfile.isApproved': true }),
    ]);

    const orders = await Order.find({ status: 'delivered' });
    const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
    const pendingApprovals = await Restaurant.countDocuments({ isApproved: false });

    const monthlyRevenue = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const month = date.toLocaleString('default', { month: 'short' });
      const monthOrders = orders.filter(
        (o) =>
          o.createdAt.getMonth() === date.getMonth() &&
          o.createdAt.getFullYear() === date.getFullYear()
      );
      monthlyRevenue.push({
        month,
        revenue: monthOrders.reduce((s, o) => s + o.total, 0),
        orders: monthOrders.length,
      });
    }

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalRestaurants,
        totalOrders,
        totalDeliveryPartners,
        totalRevenue,
        pendingApprovals,
        monthlyRevenue,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getAllUsers = async (req, res, next) => {
  try {
    const { role, page = 1, limit = 20 } = req.query;
    const query = role ? { role } : {};
    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const total = await User.countDocuments(query);
    res.json({ success: true, users, total });
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).select('-password');
    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'User deleted' });
  } catch (error) {
    next(error);
  }
};

export const getAllRestaurantsAdmin = async (req, res, next) => {
  try {
    const restaurants = await Restaurant.find()
      .populate('owner', 'name email phone')
      .sort({ createdAt: -1 });
    res.json({ success: true, restaurants });
  } catch (error) {
    next(error);
  }
};

export const getAllOrdersAdmin = async (req, res, next) => {
  try {
    const orders = await Order.find()
      .populate('customer', 'name email')
      .populate('restaurant', 'name')
      .populate('deliveryPartner', 'name')
      .sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (error) {
    next(error);
  }
};

export const createCategory = async (req, res, next) => {
  try {
    if (req.file) req.body.image = req.file.path;
    const category = await Category.create(req.body);
    res.status(201).json({ success: true, category });
  } catch (error) {
    next(error);
  }
};

export const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ order: 1 });
    res.json({ success: true, categories });
  } catch (error) {
    next(error);
  }
};

export const createCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.create(req.body);
    res.status(201).json({ success: true, coupon });
  } catch (error) {
    next(error);
  }
};

export const getCoupons = async (req, res, next) => {
  try {
    const coupons = await Coupon.find({ isActive: true });
    res.json({ success: true, coupons });
  } catch (error) {
    next(error);
  }
};

export const approveDeliveryPartner = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { 'deliveryProfile.isApproved': req.body.isApproved },
      { new: true }
    ).select('-password');
    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

export const getNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);
    res.json({ success: true, notifications });
  } catch (error) {
    next(error);
  }
};

export const markNotificationRead = async (req, res, next) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, { isRead: true });
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
};

export const getDeliveryStats = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const orders = await Order.find({ deliveryPartner: req.user._id });

    const monthlyEarnings = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const month = date.toLocaleString('default', { month: 'short' });
      const monthOrders = orders.filter(
        (o) =>
          o.status === 'delivered' &&
          o.createdAt.getMonth() === date.getMonth() &&
          o.createdAt.getFullYear() === date.getFullYear()
      );
      monthlyEarnings.push({
        month,
        deliveries: monthOrders.length,
        earnings: monthOrders.length * 32,
      });
    }

    res.json({
      success: true,
      stats: {
        totalDeliveries: user.deliveryProfile.totalDeliveries,
        earnings: user.deliveryProfile.earnings,
        rating: user.deliveryProfile.rating,
        isAvailable: user.deliveryProfile.isAvailable,
        monthlyEarnings,
        recentDeliveries: orders.slice(-10).reverse(),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const toggleDeliveryAvailability = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    user.deliveryProfile.isAvailable = !user.deliveryProfile.isAvailable;
    await user.save();
    res.json({ success: true, isAvailable: user.deliveryProfile.isAvailable });
  } catch (error) {
    next(error);
  }
};

export const addRestaurantAdmin = async (req, res, next) => {
  try {
    const { ownerName, ownerEmail, ownerPassword, ownerPhone, restaurantName, category, cuisine, address, logo, coverImage } = req.body;

    const existingUser = await User.findOne({ email: ownerEmail });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'User email already exists' });
    }

    const newUser = await User.create({
      name: ownerName,
      email: ownerEmail,
      password: ownerPassword,
      phone: ownerPhone,
      role: 'restaurant',
      isVerified: true,
    });

    const img = coverImage || logo;
    const restaurant = await Restaurant.create({
      name: restaurantName,
      owner: newUser._id,
      category,
      cuisine: Array.isArray(cuisine) ? cuisine : cuisine.split(',').map((c) => c.trim()).filter(Boolean),
      address: { street: address.street, city: address.city },
      ...(img ? { logo: img, coverImage: img } : {}),
      isApproved: true,
    });

    newUser.restaurant = restaurant._id;
    await newUser.save();

    res.status(201).json({ success: true, restaurant });
  } catch (error) {
    next(error);
  }
};

export const updateRestaurantAdmin = async (req, res, next) => {
  try {
    const { name, category, cuisine, address, deliveryTime, logo, coverImage } = req.body;
    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (category !== undefined) updateData.category = category;
    if (cuisine !== undefined) {
      updateData.cuisine = Array.isArray(cuisine)
        ? cuisine
        : cuisine.split(',').map((c) => c.trim()).filter(Boolean);
    }
    if (address !== undefined) updateData.address = address;
    if (deliveryTime !== undefined) updateData.deliveryTime = deliveryTime;
    if (logo !== undefined) {
      updateData.logo = logo;
      if (coverImage === undefined) updateData.coverImage = logo;
    }
    if (coverImage !== undefined) updateData.coverImage = coverImage;

    const restaurant = await Restaurant.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('owner', 'name email phone');

    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }
    res.json({ success: true, restaurant });
  } catch (error) {
    next(error);
  }
};

export const deleteRestaurantAdmin = async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findByIdAndDelete(req.params.id);
    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }
    res.json({ success: true, message: 'Restaurant deleted' });
  } catch (error) {
    next(error);
  }
};

export const addDeliveryPartnerAdmin = async (req, res, next) => {
  try {
    const { name, email, password, phone, vehicleType = 'bike', licenseNumber = '' } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'User email already exists' });
    }

    const partner = await User.create({
      name,
      email,
      password,
      phone,
      role: 'delivery',
      isVerified: true,
      deliveryProfile: {
        vehicleType,
        licenseNumber,
        isApproved: true,
        isAvailable: true,
      },
    });

    const partnerObj = partner.toObject();
    delete partnerObj.password;
    res.status(201).json({ success: true, partner: partnerObj });
  } catch (error) {
    next(error);
  }
};

export const getPlatformSettings = async (req, res, next) => {
  try {
    let settings = await Setting.findOne();
    if (!settings) {
      settings = await Setting.create({});
    }
    res.json({ success: true, settings });
  } catch (error) {
    next(error);
  }
};

export const updatePlatformSettings = async (req, res, next) => {
  try {
    let settings = await Setting.findOne();
    if (!settings) {
      settings = await Setting.create(req.body);
    } else {
      const fields = [
        'platformName',
        'supportEmail',
        'defaultDeliveryFee',
        'restaurantCommission',
        'deliveryCommission',
      ];
      for (const field of fields) {
        if (req.body[field] !== undefined) {
          settings[field] = req.body[field];
        }
      }
      await settings.save();
    }
    res.json({ success: true, settings });
  } catch (error) {
    next(error);
  }
};
