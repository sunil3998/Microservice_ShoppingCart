import { useCallback } from 'react';
import type { Product } from '@/shared/types/contracts';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  removeWishlistItem,
  selectWishlistItems,
  toggleWishlistItem,
} from '../store/wishlistSlice';

export function useWishlist() {
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectWishlistItems);

  const isInWishlist = useCallback(
    (productId: number): boolean => items.some((item) => item.id === productId),
    [items],
  );

  const toggleItem = useCallback(
    (product: Product) => dispatch(toggleWishlistItem(product)),
    [dispatch],
  );

  const removeItem = useCallback(
    (productId: number) => dispatch(removeWishlistItem(productId)),
    [dispatch],
  );

  return {
    items,
    count: items.length,
    isInWishlist,
    toggleItem,
    removeItem,
  };
}
