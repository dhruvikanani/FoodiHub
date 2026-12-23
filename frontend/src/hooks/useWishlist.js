import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import api from '@/api/axios';
import { fetchMe } from '@/store/slices/authSlice';

export function useWishlist() {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  const toggleWishlist = async (food) => {
    if (!user) {
      toast.error('Please login to save to wishlist');
      return;
    }

    try {
      const { data } = await api.post(`/foods/${food._id}/wishlist`);
      dispatch(fetchMe()); // Refresh user data to update the wishlist array in Redux
      
      if (data.added) {
        toast.success(`${food.name} added to wishlist! 💖`);
      } else {
        toast.success(`${food.name} removed from wishlist`);
      }
    } catch (error) {
      toast.error('Failed to update wishlist');
    }
  };

  const isWishlisted = (foodId) => {
    if (!user?.wishlist) return false;
    // Wishlist might be an array of IDs or populated objects
    return user.wishlist.some(item => 
      (typeof item === 'string' ? item : item._id) === foodId
    );
  };

  return { toggleWishlist, isWishlisted };
}
