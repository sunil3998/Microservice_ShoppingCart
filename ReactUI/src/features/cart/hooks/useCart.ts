import { useCallback } from 'react';
import { selectCurrentUser } from '@/features/auth/store/authSlice';
import { useNotifications } from '@/features/dashboard/hooks/useNotifications';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  applyCartCoupon,
  fetchCart,
  removeCartCoupon,
  removeCartItem,
  selectCart,
  selectCartItemCount,
  selectCartLoading,
  upsertCartItem,
} from '../store/cartSlice';

export function useCart() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const userId = user?.id;
  const cart = useAppSelector(selectCart);
  const isLoading = useAppSelector(selectCartLoading);
  const itemCount = useAppSelector(selectCartItemCount);
  const { notify } = useNotifications();

  const loadCart = useCallback(() => {
    if (!userId) return Promise.resolve();
    return dispatch(fetchCart(userId)).unwrap().then(() => undefined);
  }, [dispatch, userId]);

  const addOrUpdateItem = useCallback(
    async (productId: number, count = 1): Promise<boolean> => {
      if (!userId) {
        notify('Please sign in to manage your shopping cart.', 'warning');
        return false;
      }
      await dispatch(upsertCartItem({ userId, productId, count })).unwrap();
      notify('Cart updated successfully.', 'success');
      return true;
    },
    [dispatch, notify, userId],
  );

  const removeItem = useCallback(
    async (cartDetailsId: number): Promise<void> => {
      if (!userId) return;
      await dispatch(removeCartItem({ userId, cartDetailsId })).unwrap();
      notify('Item removed from cart.', 'info');
    },
    [dispatch, notify, userId],
  );

  const applyCoupon = useCallback(
    async (couponCode: string): Promise<void> => {
      if (!userId) return;
      await dispatch(applyCartCoupon({ userId, couponCode })).unwrap();
      notify(`Coupon "${couponCode}" applied.`, 'success');
    },
    [dispatch, notify, userId],
  );

  const removeCoupon = useCallback(async (): Promise<void> => {
    if (!userId) return;
    await dispatch(removeCartCoupon({ userId })).unwrap();
    notify('Coupon removed.', 'info');
  }, [dispatch, notify, userId]);

  return {
    cart,
    cartHeader: cart.cartHeader,
    cartDetails: cart.cartDetails || [],
    itemCount,
    isLoading,
    loadCart,
    addOrUpdateItem,
    removeItem,
    applyCoupon,
    removeCoupon,
  };
}
