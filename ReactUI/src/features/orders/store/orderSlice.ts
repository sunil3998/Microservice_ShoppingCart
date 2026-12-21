import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { orderService } from '@/core/api/orderService';
import { extractErrorMessage } from '@/core/utils/errorUtils';
import type { Cart, OrderHeader } from '@/shared/types/contracts';

export interface OrderState {
  items: OrderHeader[];
  selectedOrder: OrderHeader | null;
  isLoading: boolean;
  error: string | null;
}

export const fetchOrders = createAsyncThunk<OrderHeader[], string | undefined, { rejectValue: string }>(
  'orders/fetchAll',
  async (userId = '', { rejectWithValue }) => {
    try {
      return await orderService.getAll(userId);
    } catch (error: unknown) {
      return rejectWithValue(extractErrorMessage(error, 'Failed to load orders.'));
    }
  },
);

export const fetchOrderById = createAsyncThunk<
  OrderHeader | null,
  number | string,
  { rejectValue: string }
>('orders/fetchById', async (orderId, { rejectWithValue }) => {
  try {
    return await orderService.getById(orderId);
  } catch (error: unknown) {
    return rejectWithValue(extractErrorMessage(error, 'Failed to load order details.'));
  }
});

export const createOrder = createAsyncThunk<OrderHeader | null, Cart, { rejectValue: string }>(
  'orders/create',
  async (cartDto, { rejectWithValue }) => {
    try {
      return await orderService.createOrder(cartDto);
    } catch (error: unknown) {
      return rejectWithValue(extractErrorMessage(error, 'Failed to place order.'));
    }
  },
);

export const updateOrderStatus = createAsyncThunk<
  { orderId: number; status: string },
  { orderId: number; status: string },
  { rejectValue: string }
>('orders/updateStatus', async ({ orderId, status }, { rejectWithValue }) => {
  try {
    await orderService.updateStatus(orderId, status);
    return { orderId, status };
  } catch (error: unknown) {
    return rejectWithValue(extractErrorMessage(error, 'Failed to update order status.'));
  }
});

const initialState: OrderState = {
  items: [],
  selectedOrder: null,
  isLoading: false,
  error: null,
};

const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrders.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Failed to load orders.';
      })
      .addCase(fetchOrderById.fulfilled, (state, action) => {
        state.selectedOrder = action.payload;
      })
      .addCase(createOrder.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload) {
          state.items.unshift(action.payload);
          state.selectedOrder = action.payload;
        }
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Failed to place order.';
      })
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        const idx = state.items.findIndex((o) => o.orderHeaderId === action.payload.orderId);
        if (idx >= 0) {
          state.items[idx] = { ...state.items[idx], orderStatus: action.payload.status };
        }
      });
  },
});

export const selectOrders = (state: { orders: OrderState }): OrderHeader[] => state.orders.items;
export const selectOrdersLoading = (state: { orders: OrderState }): boolean => state.orders.isLoading;
export default orderSlice.reducer;
