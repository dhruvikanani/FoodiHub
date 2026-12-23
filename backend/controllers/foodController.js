import Food from '../models/Food.js';
import Restaurant from '../models/Restaurant.js';
import User from '../models/User.js';

export const getFoods = async (req, res, next) => {
  try {
    const { search, category, restaurant, trending, featured, page = 1, limit = 20 } = req.query;
    const query = { isAvailable: true };

    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }
    if (category) query.category = category;
    if (restaurant) query.restaurant = restaurant;
    if (trending === 'true') query.isTrending = true;
    if (featured === 'true') query.isFeatured = true;

    const skip = (page - 1) * limit;
    let foods = await Food.find(query)
      .populate('restaurant', 'name logo rating deliveryTime')
      .sort({ orderCount: -1 })
      .skip(skip)
      .limit(Number(limit));

    if (trending === 'true' && foods.length === 0) {
      foods = await Food.find({ isAvailable: true })
        .populate('restaurant', 'name logo rating deliveryTime')
        .sort({ orderCount: -1, rating: -1 })
        .limit(Number(limit));
    }

    res.json({ success: true, count: foods.length, foods });
  } catch (error) {
    next(error);
  }
};

export const getFood = async (req, res, next) => {
  try {
    const food = await Food.findById(req.params.id).populate('restaurant');
    if (!food) {
      return res.status(404).json({ success: false, message: 'Food not found' });
    }
    res.json({ success: true, food });
  } catch (error) {
    next(error);
  }
};

export const createFood = async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user._id });
    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }
    req.body.restaurant = restaurant._id;
    if (req.file) req.body.image = `/uploads/${req.file.filename}`;
    const food = await Food.create(req.body);
    res.status(201).json({ success: true, food });
  } catch (error) {
    next(error);
  }
};

export const updateFood = async (req, res, next) => {
  try {
    let food = await Food.findById(req.params.id);
    if (!food) {
      return res.status(404).json({ success: false, message: 'Food not found' });
    }
    if (req.user.role !== 'admin') {
      const restaurant = await Restaurant.findOne({ owner: req.user._id });
      if (!restaurant || food.restaurant.toString() !== restaurant._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized' });
      }
    }
    if (req.file) req.body.image = `/uploads/${req.file.filename}`;
    food = await Food.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ success: true, food });
  } catch (error) {
    next(error);
  }
};

export const deleteFood = async (req, res, next) => {
  try {
    const food = await Food.findById(req.params.id);
    if (!food) {
      return res.status(404).json({ success: false, message: 'Food not found' });
    }
    await food.deleteOne();
    res.json({ success: true, message: 'Food deleted' });
  } catch (error) {
    next(error);
  }
};

export const getRecommendations = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('wishlist');
    const wishlistCategories = user.wishlist?.map((f) => f.category) || [];

    let recommendations = await Food.find({
      isAvailable: true,
      category: { $in: wishlistCategories.length ? wishlistCategories : ['Pizza', 'Burger', 'Biryani'] },
    })
      .populate('restaurant', 'name logo rating')
      .sort({ rating: -1, orderCount: -1 })
      .limit(12);

    if (recommendations.length < 6) {
      const trending = await Food.find({ isTrending: true, isAvailable: true })
        .populate('restaurant', 'name logo rating')
        .limit(12 - recommendations.length);
      recommendations = [...recommendations, ...trending];
    }

    res.json({ success: true, recommendations });
  } catch (error) {
    next(error);
  }
};

export const searchSuggestions = async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q || q.length < 2) {
      return res.json({ success: true, suggestions: [] });
    }

    const [foods, restaurants] = await Promise.all([
      Food.find({ name: { $regex: q, $options: 'i' }, isAvailable: true })
        .select('name image price')
        .limit(5),
      Restaurant.find({ name: { $regex: q, $options: 'i' }, isApproved: true })
        .select('name logo cuisine')
        .limit(5),
    ]);

    res.json({ success: true, suggestions: { foods, restaurants } });
  } catch (error) {
    next(error);
  }
};

export const toggleWishlist = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const foodId = req.params.id;
    const index = user.wishlist.indexOf(foodId);

    if (index > -1) {
      user.wishlist.splice(index, 1);
    } else {
      user.wishlist.push(foodId);
    }
    await user.save();
    res.json({ success: true, wishlist: user.wishlist, added: index === -1 });
  } catch (error) {
    next(error);
  }
};

export const getWishlist = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'wishlist',
      populate: { path: 'restaurant', select: 'name logo' },
    });
    res.json({ success: true, wishlist: user.wishlist });
  } catch (error) {
    next(error);
  }
};
