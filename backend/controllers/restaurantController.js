import Restaurant from '../models/Restaurant.js';
import Food from '../models/Food.js';
import User from '../models/User.js';

export const getRestaurants = async (req, res, next) => {
  try {
    const { search, cuisine, category, featured, page = 1, limit = 12 } = req.query;
    const query = { isApproved: true };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { cuisine: { $regex: search, $options: 'i' } },
      ];
    }
    if (cuisine) query.cuisine = cuisine;
    if (category) query.category = category;
    if (featured === 'true') query.isFeatured = true;

    const skip = (page - 1) * limit;
    const restaurants = await Restaurant.find(query)
      .populate('owner', 'name email phone')
      .sort({ rating: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await Restaurant.countDocuments(query);

    res.json({
      success: true,
      count: restaurants.length,
      total,
      pages: Math.ceil(total / limit),
      restaurants,
    });
  } catch (error) {
    next(error);
  }
};

export const getRestaurant = async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id).populate('owner', 'name phone');
    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }
    const menu = await Food.find({ restaurant: restaurant._id, isAvailable: true });
    res.json({ success: true, restaurant, menu });
  } catch (error) {
    next(error);
  }
};

export const createRestaurant = async (req, res, next) => {
  try {
    req.body.owner = req.user._id;
    const restaurant = await Restaurant.create(req.body);
    await User.findByIdAndUpdate(req.user._id, { restaurant: restaurant._id, role: 'restaurant' });
    res.status(201).json({ success: true, restaurant });
  } catch (error) {
    next(error);
  }
};

export const updateRestaurant = async (req, res, next) => {
  try {
    let restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }
    if (restaurant.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    restaurant = await Restaurant.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    res.json({ success: true, restaurant });
  } catch (error) {
    next(error);
  }
};

export const getMyRestaurant = async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user._id });
    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'No restaurant found' });
    }
    res.json({ success: true, restaurant });
  } catch (error) {
    next(error);
  }
};

export const approveRestaurant = async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findByIdAndUpdate(
      req.params.id,
      { isApproved: req.body.isApproved },
      { new: true }
    );
    res.json({ success: true, restaurant });
  } catch (error) {
    next(error);
  }
};

export const getRestaurantAnalytics = async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user._id });
    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    const Order = (await import('../models/Order.js')).default;
    const orders = await Order.find({ restaurant: restaurant._id });
    const activeOrders = orders.filter((o) =>
      ['confirmed', 'preparing', 'packed', 'dispatched'].includes(o.status)
    );

    const monthlyData = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const month = date.toLocaleString('default', { month: 'short' });
      const monthOrders = orders.filter(
        (o) =>
          o.createdAt.getMonth() === date.getMonth() &&
          o.createdAt.getFullYear() === date.getFullYear()
      );
      monthlyData.push({
        month,
        orders: monthOrders.length,
        revenue: monthOrders.reduce((sum, o) => sum + (o.status === 'delivered' ? o.total : 0), 0),
      });
    }

    res.json({
      success: true,
      analytics: {
        totalOrders: restaurant.totalOrders,
        revenue: restaurant.revenue,
        activeOrders: activeOrders.length,
        rating: restaurant.rating,
        monthlyData,
        recentOrders: orders.slice(-10).reverse(),
      },
    });
  } catch (error) {
    next(error);
  }
};
