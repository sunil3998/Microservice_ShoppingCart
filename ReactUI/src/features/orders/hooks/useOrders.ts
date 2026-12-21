import { useCallback } from 'react';
import { selectCurrentUser } from '@/features/auth/store/authSlice';
import type { Cart } from '@/shared/types/contracts';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  createOrder,
  fetchOrderById,
  fetchOrders,
  selectOrders,
  selectOrdersLoading,
  updateOrderStatus,
} from '../store/orderSlice';

export function useOrders() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const userId = user?.id || '';
  const orders = useAppSelector(selectOrders);
  const isLoading = useAppSelector(selectOrdersLoading);

  const loadOrders = useCallback(
    () => dispatch(fetchOrders(userId)),
    [dispatch, userId],
  );

  const loadOrderById = useCallback(
    (orderId: number | string) => dispatch(fetchOrderById(orderId)).unwrap(),
    [dispatch],
  );

  const placeOrder = useCallback(
    (cartDto: Cart) => dispatch(createOrder(cartDto)).unwrap(),
    [dispatch],
  );

  const changeOrderStatus = useCallback(
    (orderId: number, status: string) =>
      dispatch(updateOrderStatus({ orderId, status })).unwrap(),
    [dispatch],
  );

  return {
    orders,
    isLoading,
    loadOrders,
    loadOrderById,
    placeOrder,
    changeOrderStatus,
  };
}
