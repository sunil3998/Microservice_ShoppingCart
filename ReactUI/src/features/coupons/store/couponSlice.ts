import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { couponService } from '@/core/api/couponService';
import { extractErrorMessage } from '@/core/utils/errorUtils';
import type { Coupon, CouponRequest } from '@/shared/types/contracts';

export interface CouponState {
  items: Coupon[];
  isLoading: boolean;
  error: string | null;
}

export const fetchCoupons = createAsyncThunk<Coupon[], void, { rejectValue: string }>(
  'coupons/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return await couponService.getAll();
    } catch (error: unknown) {
      return rejectWithValue(extractErrorMessage(error, 'Failed to load coupons.'));
    }
  },
);

export const createCoupon = createAsyncThunk<Coupon | null, CouponRequest, { rejectValue: string }>(
  'coupons/create',
  async (coupon, { rejectWithValue }) => {
    try {
      return await couponService.create(coupon);
    } catch (error: unknown) {
      return rejectWithValue(extractErrorMessage(error, 'Failed to create coupon.'));
    }
  },
);

export const updateCoupon = createAsyncThunk<Coupon | null, CouponRequest, { rejectValue: string }>(
  'coupons/update',
  async (coupon, { rejectWithValue }) => {
    try {
      return await couponService.update(coupon);
    } catch (error: unknown) {
      return rejectWithValue(extractErrorMessage(error, 'Failed to update coupon.'));
    }
  },
);

export const deleteCoupon = createAsyncThunk<number, number, { rejectValue: string }>(
  'coupons/delete',
  async (id, { rejectWithValue }) => {
    try {
      await couponService.remove(id);
      return id;
    } catch (error: unknown) {
      return rejectWithValue(extractErrorMessage(error, 'Failed to delete coupon.'));
    }
  },
);

const initialState: CouponState = {
  items: [],
  isLoading: false,
  error: null,
};

const couponSlice = createSlice({
  name: 'coupons',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCoupons.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchCoupons.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(fetchCoupons.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Failed to load coupons.';
      })
      .addCase(createCoupon.fulfilled, (state, action) => {
        if (action.payload) {
          state.items.unshift(action.payload);
        }
      })
      .addCase(updateCoupon.fulfilled, (state, action) => {
        if (!action.payload) return;
        const idx = state.items.findIndex((c) => c.id === action.payload?.id);
        if (idx >= 0) {
          state.items[idx] = action.payload;
        }
      })
      .addCase(deleteCoupon.fulfilled, (state, action) => {
        state.items = state.items.filter((c) => c.id !== action.payload);
      });
  },
});

export const selectCoupons = (state: { coupons: CouponState }): Coupon[] => state.coupons.items;
export const selectCouponsLoading = (state: { coupons: CouponState }): boolean =>
  state.coupons.isLoading;
export default couponSlice.reducer;
