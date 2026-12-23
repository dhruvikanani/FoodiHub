import express from 'express';
import {
  register,
  login,
  googleLogin,
  verifyOTP,
  forgotPassword,
  resetPassword,
  getMe,
  logout,
  updateProfile,
  addAddress,
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/google', googleLogin);
router.post('/verify-otp', verifyOTP);
router.post('/forgot-password', forgotPassword);
router.put('/reset-password/:token', resetPassword);
router.get('/me', protect, getMe);
router.post('/logout', protect, logout);
router.put('/profile', protect, updateProfile);
router.post('/addresses', protect, addAddress);

export default router;
