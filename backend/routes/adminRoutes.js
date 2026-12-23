import express from 'express';
import {
  getDashboardStats,
  getAllUsers,
  updateUser,
  deleteUser,
  getAllRestaurantsAdmin,
  getAllOrdersAdmin,
  createCategory,
  getCategories,
  createCoupon,
  getCoupons,
  approveDeliveryPartner,
  getNotifications,
  markNotificationRead,
  getDeliveryStats,
  toggleDeliveryAvailability,
  addRestaurantAdmin,
  updateRestaurantAdmin,
  deleteRestaurantAdmin,
  addDeliveryPartnerAdmin,
  getPlatformSettings,
  updatePlatformSettings
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = express.Router();

router.get('/categories', getCategories);
router.get('/coupons', getCoupons);
router.get('/notifications', protect, getNotifications);
router.put('/notifications/:id/read', protect, markNotificationRead);
router.get('/delivery/stats', protect, authorize('delivery'), getDeliveryStats);
router.put('/delivery/availability', protect, authorize('delivery'), toggleDeliveryAvailability);

export const adminProtectedRouter = express.Router();
adminProtectedRouter.use(protect, authorize('admin'));

adminProtectedRouter.get('/dashboard', getDashboardStats);
adminProtectedRouter.get('/users', getAllUsers);
adminProtectedRouter.put('/users/:id', updateUser);
adminProtectedRouter.delete('/users/:id', deleteUser);
adminProtectedRouter.get('/restaurants', getAllRestaurantsAdmin);
adminProtectedRouter.get('/orders', getAllOrdersAdmin);
adminProtectedRouter.post('/categories', upload.single('image'), createCategory);
adminProtectedRouter.post('/coupons', createCoupon);
adminProtectedRouter.put('/delivery/:id/approve', approveDeliveryPartner);
adminProtectedRouter.post('/delivery', addDeliveryPartnerAdmin);
adminProtectedRouter.post('/restaurants', addRestaurantAdmin);
adminProtectedRouter.put('/restaurants/:id', updateRestaurantAdmin);
adminProtectedRouter.delete('/restaurants/:id', deleteRestaurantAdmin);
adminProtectedRouter.get('/settings', getPlatformSettings);
adminProtectedRouter.put('/settings', updatePlatformSettings);

export default router;
