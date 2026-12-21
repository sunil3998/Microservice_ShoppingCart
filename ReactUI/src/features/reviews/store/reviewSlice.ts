import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { reviewService } from '@/core/api/persistenceService';
import type { ProductReview } from '@/shared/types/contracts';

export interface ReviewState {
  byProductId: Record<string, ProductReview[]>;
}

const initialState: ReviewState = {
  byProductId: reviewService.getAll(),
};

const reviewSlice = createSlice({
  name: 'reviews',
  initialState,
  reducers: {
    addProductReview(
      state,
      action: PayloadAction<{ productId: string; review: ProductReview }>,
    ) {
      const { productId, review } = action.payload;
      if (!productId || !review) return;
      const existing = state.byProductId[productId] || [];
      const updatedMap: Record<string, ProductReview[]> = {
        ...state.byProductId,
        [productId]: [review, ...existing],
      };
      state.byProductId = reviewService.saveAll(updatedMap);
    },
  },
});

export const { addProductReview } = reviewSlice.actions;
export const selectReviewsByProduct =
  (productId: string) =>
  (state: { reviews: ReviewState }): ProductReview[] =>
    state.reviews.byProductId[productId] || [];
export default reviewSlice.reducer;
