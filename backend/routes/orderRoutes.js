import express from 'express';
import {
  createOrder,
  getOrders,
  getOrder,
  updateOrderStatus,
  assignDeliveryPartner,
  updateTrackingLocation,
  getAvailableDeliveries,
  rateOrder,
  validateCoupon,
  simulateProgress,
  cancelOrder
} from '../controllers/orderController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.post('/', protect, createOrder);
router.post('/validate-coupon', protect, validateCoupon);
router.get('/', protect, getOrders);
router.get('/available-deliveries', protect, authorize('delivery'), getAvailableDeliveries);
router.get('/:id', protect, getOrder);
router.put('/:id/status', protect, authorize('customer', 'restaurant', 'admin', 'delivery'), updateOrderStatus);
router.put('/:id/cancel', protect, cancelOrder);
router.put('/:id/assign', protect, authorize('delivery'), assignDeliveryPartner);
router.put('/:id/tracking', protect, authorize('delivery'), updateTrackingLocation);
router.post('/:id/rate', protect, rateOrder);

router.post('/:id/simulate', protect, simulateProgress);

export default router;
