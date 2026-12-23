import Order from '../models/Order.js';
import Food from '../models/Food.js';
import Restaurant from '../models/Restaurant.js';
import Coupon from '../models/Coupon.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import sendEmail from '../utils/sendEmail.js';

const emitOrderUpdate = (io, order, event = 'orderUpdate') => {
  if (!io) return;
  io.to(`user_${order.customer}`).emit(event, order);
  io.to(`restaurant_${order.restaurant}`).emit(event, order);
  if (order.deliveryPartner) {
    io.to(`user_${order.deliveryPartner}`).emit(event, order);
  }
  io.to('admin').emit(event, order);
};

export const createOrder = async (req, res, next) => {
  try {
    const { items, deliveryAddress, paymentMethod, couponCode } = req.body;

    if (!items?.length) {
      return res.status(400).json({ success: false, message: 'No items in order' });
    }

    const foodIds = items.map((i) => i.food);
    const foods = await Food.find({ _id: { $in: foodIds } }).populate('restaurant');
    const restaurantId = foods[0].restaurant._id.toString();

    const orderItems = items.map((item) => {
      const food = foods.find((f) => f._id.toString() === item.food);
      return {
        food: food._id,
        name: food.name,
        price: food.discountPrice || food.price,
        quantity: item.quantity,
        addons: item.addons || [],
        image: food.image,
      };
    });

    let subtotal = orderItems.reduce(
      (sum, item) =>
        sum + item.price * item.quantity + (item.addons?.reduce((s, a) => s + a.price, 0) || 0),
      0
    );

    const restaurant = await Restaurant.findById(restaurantId);
    let discount = 0;
    let coupon = null;

    if (couponCode) {
      coupon = await Coupon.findOne({
        code: couponCode.toUpperCase(),
        isActive: true,
        validUntil: { $gt: Date.now() },
      });
      if (coupon && coupon.usedCount < coupon.usageLimit && subtotal >= coupon.minOrderAmount) {
        discount =
          coupon.discountType === 'percentage'
            ? Math.min((subtotal * coupon.discountValue) / 100, coupon.maxDiscount || Infinity)
            : coupon.discountValue;
        coupon.usedCount += 1;
        await coupon.save();
      }
    }

    const deliveryFee = subtotal >= 299 ? 0 : (restaurant.deliveryFee || 40);
    const tax = Math.round(subtotal * 0.05);
    const total = subtotal + deliveryFee + tax - discount;
    const loyaltyPointsEarned = Math.floor(total / 10);

    const order = await Order.create({
      customer: req.user._id,
      restaurant: restaurantId,
      items: orderItems,
      subtotal,
      deliveryFee,
      tax,
      discount,
      coupon: coupon?._id,
      total,
      paymentMethod: paymentMethod || 'razorpay',
      deliveryAddress,
      loyaltyPointsEarned,
      statusHistory: [{ status: 'pending', note: 'Order placed' }],
      estimatedDelivery: new Date(Date.now() + 45 * 60 * 1000),
    });

    await Notification.create({
      user: req.user._id,
      title: 'Order Placed!',
      message: `Your order #${order.orderNumber} has been placed successfully.`,
      type: 'order',
      order: order._id,
    });

    // Send email receipt
    const user = await User.findById(req.user._id);
    const emailHtml = `
      <h2>Order Receipt - ${order.orderNumber}</h2>
      <p>Hi ${user.name}, your order from FoodiHub has been successfully placed!</p>
      <h3>Items:</h3>
      <ul>
        ${orderItems.map(i => `<li>${i.name} x${i.quantity} - ₹${i.price * i.quantity}</li>`).join('')}
      </ul>
      <p><strong>Subtotal:</strong> ₹${subtotal}</p>
      <p><strong>Delivery Fee:</strong> ${deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}</p>
      <p><strong>Tax:</strong> ₹${tax}</p>
      ${discount ? `<p><strong>Discount:</strong> -₹${discount}</p>` : ''}
      <hr/>
      <h3><strong>Total: ₹${total}</strong></h3>
      <p>Payment Method: ${paymentMethod.toUpperCase()}</p>
      <p>Delivery Address: ${deliveryAddress.street}, ${deliveryAddress.city} - ${deliveryAddress.zipCode}</p>
    `;
    
    // We run it asynchronously without awaiting so it doesn't block the API response
    sendEmail({
      email: user.email,
      subject: `FoodiHub - Receipt for Order #${order.orderNumber}`,
      html: emailHtml,
    });

    emitOrderUpdate(req.app.get('io'), order, 'newOrder');

    res.status(201).json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

export const getOrders = async (req, res, next) => {
  try {
    let query = {};

    if (req.user.role === 'customer') {
      query.customer = req.user._id;
    } else if (req.user.role === 'restaurant') {
      const restaurant = await Restaurant.findOne({ owner: req.user._id });
      query.restaurant = restaurant?._id;
    } else if (req.user.role === 'delivery') {
      query.deliveryPartner = req.user._id;
    }

    const orders = await Order.find(query)
      .populate('customer', 'name phone avatar')
      .populate('restaurant', 'name logo address phone')
      .populate('deliveryPartner', 'name phone deliveryProfile')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    next(error);
  }
};

export const getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer', 'name phone avatar addresses')
      .populate('restaurant', 'name logo address phone')
      .populate('deliveryPartner', 'name phone deliveryProfile')
      .populate('items.food');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status, note, paymentStatus, razorpayPaymentId } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (status === 'cancelled' && order.status === 'delivered') {
      return res.status(400).json({ success: false, message: 'Delivered order cannot be cancelled' });
    }

    order.status = status;
    order.statusHistory.push({ status, note: note || `Order ${status}` });

    if (paymentStatus) {
      order.paymentStatus = paymentStatus;
    }
    if (razorpayPaymentId) {
      order.razorpayPaymentId = razorpayPaymentId;
    }

    if (status === 'cancelled') {
      order.cancelledBy = req.user.role;
      if (order.paymentStatus === 'paid') {
        const pct = req.user.role === 'admin' ? 100 : 75;
        order.paymentStatus = 'refunded';
        order.refundPercentage = pct;
        order.refundAmount = Math.round((order.total * pct) / 100);
      }
    }

    if (status === 'delivered') {
      order.deliveredAt = new Date();
      order.paymentStatus = order.paymentMethod === 'cod' ? 'paid' : order.paymentStatus;

      await Restaurant.findByIdAndUpdate(order.restaurant, {
        $inc: { totalOrders: 1, revenue: order.total },
      });

      await User.findByIdAndUpdate(order.customer, {
        $inc: { loyaltyPoints: order.loyaltyPointsEarned },
      });

      if (order.deliveryPartner) {
        const earning = Math.round(order.deliveryFee * 0.8);
        await User.findByIdAndUpdate(order.deliveryPartner, {
          $inc: { 'deliveryProfile.earnings': earning, 'deliveryProfile.totalDeliveries': 1 },
        });
      }
    }

    await order.save();

    const statusMessages = {
      confirmed: 'Your order has been confirmed!',
      preparing: 'Your food is being prepared!',
      packed: 'Your order is packed and ready!',
      dispatched: 'Your order is on the way!',
      delivered: 'Your order has been delivered! Enjoy!',
      cancelled: order.refundAmount > 0
        ? `Your order was cancelled. ${order.refundPercentage}% refund (₹${order.refundAmount}) initiated.`
        : 'Your order was cancelled.',
    };

    await Notification.create({
      user: order.customer,
      title: 'Order Update',
      message: statusMessages[status] || `Order status: ${status}`,
      type: 'order',
      order: order._id,
    });

    emitOrderUpdate(req.app.get('io'), order, 'orderStatusUpdate');

    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

export const cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this order' });
    }

    const cancellableStatuses = ['pending', 'confirmed', 'preparing', 'packed'];
    if (!cancellableStatuses.includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: 'Order cannot be cancelled after it has been dispatched',
      });
    }

    order.status = 'cancelled';
    order.cancelledBy = 'customer';
    order.statusHistory.push({ status: 'cancelled', note: 'Cancelled by customer' });

    if (order.paymentStatus === 'paid') {
      order.paymentStatus = 'refunded';
      order.refundPercentage = 75;
      order.refundAmount = Math.round(order.total * 0.75);
    }

    await order.save();

    await Notification.create({
      user: order.restaurant,
      title: 'Order Cancelled',
      message: `Order #${order.orderNumber} was cancelled by the customer.`,
      type: 'order',
      order: order._id,
    });

    emitOrderUpdate(req.app.get('io'), order, 'orderStatusUpdate');

    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

export const assignDeliveryPartner = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    if (order.deliveryPartner) {
      return res.status(400).json({ success: false, message: 'Order is already assigned to another partner' });
    }

    order.deliveryPartner = req.user._id;
    order.status = 'dispatched';
    order.statusHistory.push({ status: 'dispatched', note: 'Delivery partner assigned' });
    await order.save();

    await Notification.create({
      user: order.customer,
      title: 'Order Dispatched',
      message: 'Your delivery partner is on the way!',
      type: 'delivery',
      order: order._id,
    });

    emitOrderUpdate(req.app.get('io'), order, 'orderAssigned');

    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

export const updateTrackingLocation = async (req, res, next) => {
  try {
    const { lat, lng } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      {
        trackingLocation: { lat, lng, updatedAt: new Date() },
      },
      { new: true }
    );

    await User.findByIdAndUpdate(req.user._id, {
      'deliveryProfile.currentLocation': { lat, lng, updatedAt: new Date() },
    });

    req.app.get('io')?.to(`user_${order.customer}`).emit('trackingUpdate', {
      orderId: order._id,
      location: { lat, lng },
    });

    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

export const getAvailableDeliveries = async (req, res, next) => {
  try {
    const orders = await Order.find({
      status: 'packed',
      deliveryPartner: { $exists: false },
    })
      .populate('restaurant', 'name address')
      .populate('customer', 'name phone')
      .sort({ createdAt: -1 });

    res.json({ success: true, orders });
  } catch (error) {
    next(error);
  }
};

export const rateOrder = async (req, res, next) => {
  try {
    const { rating, review } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order || order.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    order.rating = rating;
    order.review = review;
    await order.save();

    const Review = (await import('../models/Review.js')).default;
    await Review.create({
      user: req.user._id,
      restaurant: order.restaurant,
      order: order._id,
      rating,
      comment: review,
    });

    res.json({ success: true, message: 'Review submitted' });
  } catch (error) {
    next(error);
  }
};

export const validateCoupon = async (req, res, next) => {
  try {
    const { code, subtotal } = req.body;
    const coupon = await Coupon.findOne({
      code: code.toUpperCase(),
      isActive: true,
      validUntil: { $gt: Date.now() },
    });

    if (!coupon || coupon.usedCount >= coupon.usageLimit) {
      return res.status(400).json({ success: false, message: 'Invalid coupon' });
    }
    if (subtotal < coupon.minOrderAmount) {
      return res.status(400).json({
        success: false,
        message: `Minimum order amount is ₹${coupon.minOrderAmount}`,
      });
    }

    const discount =
      coupon.discountType === 'percentage'
        ? Math.min((subtotal * coupon.discountValue) / 100, coupon.maxDiscount || Infinity)
        : coupon.discountValue;

    res.json({ success: true, coupon, discount });
  } catch (error) {
    next(error);
  }
};

export const simulateProgress = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    const statusFlow = ['pending', 'confirmed', 'preparing', 'packed', 'dispatched', 'delivered'];
    const currentIndex = statusFlow.indexOf(order.status);
    
    if (currentIndex === -1 || currentIndex === statusFlow.length - 1) {
      return res.json({ success: true, message: 'Order is already delivered', order });
    }

    const nextStatus = statusFlow[currentIndex + 1];
    order.status = nextStatus;
    order.statusHistory.push({ status: nextStatus, note: `Simulated status update to ${nextStatus}` });

    if (nextStatus === 'dispatched') {
      // Simulate assigning a delivery partner (prioritize delivery2 for demo purposes)
      let driver = await User.findOne({ email: 'delivery2@foodiehub.com' });
      if (!driver) driver = await User.findOne({ role: 'delivery' });
      if (driver) order.deliveryPartner = driver._id;
      
      // Simulate live location
      order.trackingLocation = { lat: 23.0225 + (Math.random() * 0.02), lng: 72.5714 + (Math.random() * 0.02), updatedAt: new Date() };
    }

    if (nextStatus === 'delivered') {
      order.deliveredAt = new Date();
      if (order.paymentMethod === 'cod') order.paymentStatus = 'paid';
    }

    await order.save();
    emitOrderUpdate(req.app.get('io'), order, 'orderStatusUpdate');

    res.json({ success: true, message: `Order progressed to ${nextStatus}`, order });
  } catch (error) {
    next(error);
  }
};
