import { STORAGE_KEYS } from '../constants/appConstants';
import { storageUtils } from '../utils/storageUtils';
import type { ProductReview, SavedAddress } from '@/shared/types/contracts';

type ReviewsByProductMap = Record<string, ProductReview[]>;
type AddressesByUserMap = Record<string, SavedAddress[]>;

export const reviewService = {
  getAll(): ReviewsByProductMap {
    return storageUtils.getJson<ReviewsByProductMap>(STORAGE_KEYS.REVIEWS, {});
  },

  saveAll(reviewsByProduct: ReviewsByProductMap): ReviewsByProductMap {
    storageUtils.setJson<ReviewsByProductMap>(STORAGE_KEYS.REVIEWS, reviewsByProduct);
    return reviewsByProduct;
  },
};

export const profileService = {
  getAddresses(userId = 'guest'): SavedAddress[] {
    const all = storageUtils.getJson<AddressesByUserMap>(STORAGE_KEYS.PROFILE_ADDRESSES, {});
    return Array.isArray(all[userId]) ? all[userId] : [];
  },

  saveAddresses(userId = 'guest', addresses: SavedAddress[] = []): SavedAddress[] {
    const all = storageUtils.getJson<AddressesByUserMap>(STORAGE_KEYS.PROFILE_ADDRESSES, {});
    all[userId] = addresses;
    storageUtils.setJson<AddressesByUserMap>(STORAGE_KEYS.PROFILE_ADDRESSES, all);
    return addresses;
  },
};
