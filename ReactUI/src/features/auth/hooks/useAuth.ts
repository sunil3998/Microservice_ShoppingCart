import { useCallback } from 'react';
import { resetCart } from '@/features/cart/store/cartSlice';
import { loadAddressesForUser } from '@/features/profile/store/profileSlice';
import { loadWishlistForUser } from '@/features/wishlist/store/wishlistSlice';
import type { LoginRequest, RegisterRequest } from '@/shared/types/contracts';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  clearAuthError,
  loginUser,
  logoutUser,
  registerUser,
  selectAuth,
  selectCurrentUser,
  selectIsAdmin,
  selectIsAuthenticated,
} from '../store/authSlice';

export function useAuth() {
  const dispatch = useAppDispatch();
  const auth = useAppSelector(selectAuth);
  const user = useAppSelector(selectCurrentUser);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const isAdmin = useAppSelector(selectIsAdmin);

  const login = useCallback(
    async (credentials: LoginRequest) => {
      const result = await dispatch(loginUser(credentials)).unwrap();
      const userId = result.user?.id || 'guest';
      dispatch(loadWishlistForUser(userId));
      dispatch(loadAddressesForUser(userId));
      return result;
    },
    [dispatch],
  );

  const register = useCallback(
    (payload: RegisterRequest) => dispatch(registerUser(payload)).unwrap(),
    [dispatch],
  );

  const logout = useCallback(() => {
    dispatch(logoutUser());
    dispatch(resetCart());
    dispatch(loadWishlistForUser('guest'));
    dispatch(loadAddressesForUser('guest'));
  }, [dispatch]);

  const clearError = useCallback(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  return {
    ...auth,
    user,
    isAuthenticated,
    isAdmin,
    login,
    register,
    logout,
    clearError,
  };
}
