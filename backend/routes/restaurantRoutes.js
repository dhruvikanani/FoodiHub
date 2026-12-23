import express from 'express';
import {
  getRestaurants,
  getRestaurant,
  createRestaurant,
  updateRestaurant,
  getMyRestaurant,
  approveRestaurant,
  getRestaurantAnalytics,
} from '../controllers/restaurantController.js';
import { protect, authorize } from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = express.Router();

router.get('/', getRestaurants);
router.get('/my', protect, authorize('restaurant'), getMyRestaurant);
router.get('/analytics', protect, authorize('restaurant'), getRestaurantAnalytics);
router.get('/:id', getRestaurant);
router.post('/', protect, upload.single('logo'), createRestaurant);
router.put('/:id', protect, upload.single('logo'), updateRestaurant);
router.put('/:id/approve', protect, authorize('admin'), approveRestaurant);

export default router;
