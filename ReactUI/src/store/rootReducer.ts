import { combineReducers } from '@reduxjs/toolkit';
import authReducer from '@/features/auth/store/authSlice';
import cartReducer from '@/features/cart/store/cartSlice';
import categoryReducer from '@/features/categories/store/categorySlice';
import couponReducer from '@/features/coupons/store/couponSlice';
import notificationReducer from '@/features/dashboard/store/notificationSlice';
import orderReducer from '@/features/orders/store/orderSlice';
import productReducer from '@/features/products/store/productSlice';
import profileReducer from '@/features/profile/store/profileSlice';
import reviewReducer from '@/features/reviews/store/reviewSlice';
import wishlistReducer from '@/features/wishlist/store/wishlistSlice';

export const rootReducer = combineReducers({
  auth: authReducer,
  products: productReducer,
  categories: categoryReducer,
  coupons: couponReducer,
  cart: cartReducer,
  wishlist: wishlistReducer,
  orders: orderReducer,
  notifications: notificationReducer,
  reviews: reviewReducer,
  profile: profileReducer,
});
