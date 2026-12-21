import type { Product } from '@/shared/types/contracts';
import { STORAGE_KEYS } from '../constants/appConstants';
import { storageUtils } from '../utils/storageUtils';

type WishlistMap = Record<string, Product[]>;

export const wishlistService = {
  getAll(userId = 'guest'): Product[] {
    const all = storageUtils.getJson<WishlistMap>(STORAGE_KEYS.WISHLIST, {});
    return Array.isArray(all[userId]) ? all[userId] : [];
  },

  saveAll(userId = 'guest', items: Product[] = []): Product[] {
    const all = storageUtils.getJson<WishlistMap>(STORAGE_KEYS.WISHLIST, {});
    all[userId] = items;
    storageUtils.setJson<WishlistMap>(STORAGE_KEYS.WISHLIST, all);
    return items;
  },
};
