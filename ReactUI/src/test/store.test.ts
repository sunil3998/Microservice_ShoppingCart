import { describe, expect, it } from 'vitest';
import { logoutUser } from '@/features/auth/store/authSlice';
import {
  selectFilteredProducts,
  setSearchQuery,
  setSelectedCategory,
  setSortBy,
} from '@/features/products/store/productSlice';
import { toggleWishlistItem } from '@/features/wishlist/store/wishlistSlice';
import type { Product } from '@/shared/types/contracts';
import { createAppStore } from '@/store/store';

describe('Redux store & slices', () => {
  it('filters and sorts products through selectors', () => {
    const store = createAppStore({
      products: {
        items: [
          { id: 1, name: 'Phone X', categoryName: 'Electronics', price: 25000, description: '5G phone' },
          { id: 2, name: 'Running Shoes', categoryName: 'Fashion', price: 1500, description: 'Light shoe' },
          { id: 3, name: 'Earbuds Pro', categoryName: 'Electronics', price: 3000, description: 'ANC audio' },
        ],
        selectedProduct: null,
        searchQuery: '',
        selectedCategory: 'All',
        sortBy: 'featured',
        isLoading: false,
        error: null,
      },
    });

    store.dispatch(setSelectedCategory('Electronics'));
    store.dispatch(setSortBy('price-asc'));
    let results = selectFilteredProducts(store.getState());
    expect(results.map((p) => p.id)).toEqual([3, 1]);

    store.dispatch(setSearchQuery('earbuds'));
    results = selectFilteredProducts(store.getState());
    expect(results.map((p) => p.id)).toEqual([3]);
  });

  it('toggles wishlist items and clears auth state on logout', () => {
    const store = createAppStore({
      auth: {
        user: { id: 'u1', email: 'alex@test.com', name: 'Alex', roles: ['CUSTOMER'] },
        token: 'fake-token',
        isAuthenticated: true,
        isLoading: false,
        error: null,
        resetEmail: '',
        isOtpVerified: false,
      },
    });

    const laptop: Product = {
      id: 99,
      name: 'Laptop',
      categoryName: 'Electronics',
      price: 55000,
      description: 'Ultrabook',
    };

    store.dispatch(toggleWishlistItem(laptop));
    expect(store.getState().wishlist.items).toHaveLength(1);

    store.dispatch(toggleWishlistItem(laptop));
    expect(store.getState().wishlist.items).toHaveLength(0);

    store.dispatch(logoutUser());
    expect(store.getState().auth.isAuthenticated).toBe(false);
    expect(store.getState().auth.user).toBeNull();
  });
});
