import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { cartService } from '@/core/api/cartService';
import { extractErrorMessage } from '@/core/utils/errorUtils';
import { createEmptyCart } from '@/shared/models/apiModels';
import type { Cart } from '@/shared/types/contracts';

export interface CartState {
  data: Cart;
  isLoading: boolean;
  error: string | null;
}

export const fetchCart = createAsyncThunk<Cart, string, { rejectValue: string }>(
  'cart/fetchByUser',
  async (userId, { rejectWithValue }) => {
    try {
      return await cartService.getByUserId(userId);
    } catch (error: unknown) {
      return rejectWithValue(extractErrorMessage(error, 'Failed to load cart.'));
    }
  },
);

export const upsertCartItem = createAsyncThunk<
  Cart,
  { userId: string; productId: number; count: number },
  { rejectValue: string }
>('cart/upsert', async ({ userId, productId, count }, { dispatch, rejectWithValue }) => {
  try {
    await cartService.upsert({
      cartHeader: { userId },
      cartDetails: [{ productId, count }],
    });
    return await dispatch(fetchCart(userId)).unwrap();
  } catch (error: unknown) {
    return rejectWithValue(extractErrorMessage(error, 'Could not update cart item.'));
  }
});

export const removeCartItem = createAsyncThunk<
  Cart,
  { userId: string; cartDetailsId: number },
  { rejectValue: string }
>('cart/removeItem', async ({ userId, cartDetailsId }, { dispatch, rejectWithValue }) => {
  try {
    await cartService.removeCartItem(cartDetailsId);
    return await dispatch(fetchCart(userId)).unwrap();
  } catch (error: unknown) {
    return rejectWithValue(extractErrorMessage(error, 'Could not remove item.'));
  }
});

export const applyCartCoupon = createAsyncThunk<
  Cart,
  { userId: string; couponCode: string },
  { rejectValue: string }
>('cart/applyCoupon', async ({ userId, couponCode }, { dispatch, rejectWithValue }) => {
  try {
    await cartService.applyCoupon({
      cartHeader: { userId, couponCode },
      cartDetails: [],
    });
    return await dispatch(fetchCart(userId)).unwrap();
  } catch (error: unknown) {
    return rejectWithValue(extractErrorMessage(error, 'Invalid coupon code.'));
  }
});

export const removeCartCoupon = createAsyncThunk<
  Cart,
  { userId: string },
  { rejectValue: string }
>('cart/removeCoupon', async ({ userId }, { dispatch, rejectWithValue }) => {
  try {
    await cartService.removeCoupon({
      cartHeader: { userId, couponCode: '' },
      cartDetails: [],
    });
    return await dispatch(fetchCart(userId)).unwrap();
  } catch (error: unknown) {
    return rejectWithValue(extractErrorMessage(error, 'Failed to remove coupon.'));
  }
});

const initialState: CartState = {
  data: createEmptyCart(),
  isLoading: false,
  error: null,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    resetCart(state) {
      state.data = createEmptyCart();
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.isLoading = false;
        state.data = action.payload || createEmptyCart();
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Failed to load cart.';
      })
      .addCase(upsertCartItem.fulfilled, (state, action) => {
        state.data = action.payload;
      })
      .addCase(removeCartItem.fulfilled, (state, action) => {
        state.data = action.payload;
      })
      .addCase(applyCartCoupon.fulfilled, (state, action) => {
        state.data = action.payload;
      })
      .addCase(removeCartCoupon.fulfilled, (state, action) => {
        state.data = action.payload;
      });
  },
});

export const { resetCart } = cartSlice.actions;
export const selectCart = (state: { cart: CartState }): Cart => state.cart.data;
export const selectCartLoading = (state: { cart: CartState }): boolean => state.cart.isLoading;
export const selectCartItemCount = (state: { cart: CartState }): number =>
  (state.cart.data?.cartDetails || []).reduce((sum, item) => sum + Number(item.count || 0), 0);

export default cartSlice.reducer;
