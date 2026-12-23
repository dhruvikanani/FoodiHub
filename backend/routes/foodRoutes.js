import express from 'express';
import {
  getFoods,
  getFood,
  createFood,
  updateFood,
  deleteFood,
  getRecommendations,
  searchSuggestions,
  toggleWishlist,
  getWishlist,
} from '../controllers/foodController.js';
import { protect, authorize } from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = express.Router();

router.get('/', getFoods);
router.get('/search/suggestions', searchSuggestions);
router.get('/recommendations', protect, getRecommendations);
router.get('/wishlist', protect, getWishlist);
router.get('/:id', getFood);
router.post('/', protect, authorize('restaurant', 'admin'), upload.single('image'), createFood);
router.put('/:id', protect, authorize('restaurant', 'admin'), upload.single('image'), updateFood);
router.delete('/:id', protect, authorize('restaurant', 'admin'), deleteFood);
router.post('/:id/wishlist', protect, toggleWishlist);

export default router;
