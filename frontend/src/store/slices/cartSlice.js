import { createSlice } from '@reduxjs/toolkit';

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: JSON.parse(localStorage.getItem('cart') || '[]'),
    restaurant: JSON.parse(localStorage.getItem('cartRestaurant') || 'null'),
  },
  reducers: {
    addToCart: (state, action) => {
      const { food, quantity = 1, addons = [] } = action.payload;
      const restaurantId = food.restaurant?._id || food.restaurant;

      if (state.restaurant && state.restaurant !== restaurantId) {
        state.items = [];
      }
      state.restaurant = restaurantId;

      const existing = state.items.find((i) => i.food._id === food._id);
      if (existing) {
        existing.quantity += quantity;
      } else {
        state.items.push({ food, quantity, addons });
      }
      localStorage.setItem('cart', JSON.stringify(state.items));
      localStorage.setItem('cartRestaurant', JSON.stringify(state.restaurant));
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter((i) => i.food._id !== action.payload);
      if (state.items.length === 0) state.restaurant = null;
      localStorage.setItem('cart', JSON.stringify(state.items));
      localStorage.setItem('cartRestaurant', JSON.stringify(state.restaurant));
    },
    updateQuantity: (state, action) => {
      const { foodId, quantity } = action.payload;
      const item = state.items.find((i) => i.food._id === foodId);
      if (item) {
        item.quantity = quantity;
        if (quantity <= 0) {
          state.items = state.items.filter((i) => i.food._id !== foodId);
        }
      }
      if (state.items.length === 0) state.restaurant = null;
      localStorage.setItem('cart', JSON.stringify(state.items));
      localStorage.setItem('cartRestaurant', JSON.stringify(state.restaurant));
    },
    clearCart: (state) => {
      state.items = [];
      state.restaurant = null;
      localStorage.removeItem('cart');
      localStorage.removeItem('cartRestaurant');
    },
  },
});

export const { addToCart, removeFromCart, updateQuantity, clearCart } = cartSlice.actions;

export const selectCartTotal = (state) =>
  state.cart.items.reduce(
    (sum, item) =>
      sum + (item.food.discountPrice || item.food.price) * item.quantity,
    0
  );

export const selectCartCount = (state) =>
  state.cart.items.reduce((sum, item) => sum + item.quantity, 0);

export default cartSlice.reducer;
