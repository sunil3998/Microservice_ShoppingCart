import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { wishlistService } from '@/core/api/wishlistService';
import type { Product } from '@/shared/types/contracts';

export interface WishlistState {
  items: Product[];
  activeUserId: string;
}

const initialState: WishlistState = {
  items: wishlistService.getAll('guest'),
  activeUserId: 'guest',
};

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    loadWishlistForUser(state, action: PayloadAction<string>) {
      const userId = action.payload || 'guest';
      state.activeUserId = userId;
      state.items = wishlistService.getAll(userId);
    },
    toggleWishlistItem(state, action: PayloadAction<Product>) {
      const product = action.payload;
      if (!product || !product.id) return;

      const exists = state.items.some((item) => item.id === product.id);
      const nextItems = exists
        ? state.items.filter((item) => item.id !== product.id)
        : [...state.items, product];

      state.items = wishlistService.saveAll(state.activeUserId, nextItems);
    },
    removeWishlistItem(state, action: PayloadAction<number>) {
      const productId = action.payload;
      const nextItems = state.items.filter((item) => item.id !== productId);
      state.items = wishlistService.saveAll(state.activeUserId, nextItems);
    },
  },
});

export const { loadWishlistForUser, toggleWishlistItem, removeWishlistItem } =
  wishlistSlice.actions;
export const selectWishlistItems = (state: { wishlist: WishlistState }): Product[] =>
  state.wishlist.items;
export default wishlistSlice.reducer;
