import { createEmptyCart } from '@/shared/models/apiModels';
import type { Cart } from '@/shared/types/contracts';
import { API_ENDPOINTS } from '../constants/appConstants';
import { apiClient, unwrapResponse } from './apiClient';

export interface CartUpsertPayload {
  cartHeader: { userId: string; couponCode?: string };
  cartDetails: Array<{ productId: number; count: number }>;
}

export interface CartCouponPayload {
  cartHeader: { userId: string; couponCode: string };
  cartDetails: never[];
}

export const cartService = {
  async getByUserId(userId: string): Promise<Cart> {
    if (!userId) {
      return createEmptyCart();
    }
    const response = await apiClient.get<unknown>(API_ENDPOINTS.CART.GET_BY_USER(userId));
    const result = unwrapResponse<Cart>(response, 'Failed to load shopping cart.');
    return result || createEmptyCart(userId);
  },

  async upsert(cartDto: CartUpsertPayload): Promise<unknown> {
    const response = await apiClient.post<unknown>(API_ENDPOINTS.CART.UPSERT, cartDto);
    return unwrapResponse<unknown>(response, 'Failed to update cart.');
  },

  async removeCartItem(cartDetailsId: number): Promise<unknown> {
    const response = await apiClient.post<unknown>(API_ENDPOINTS.CART.REMOVE, cartDetailsId);
    return unwrapResponse<unknown>(response, 'Failed to remove item from cart.');
  },

  async applyCoupon(cartDto: CartCouponPayload): Promise<unknown> {
    const response = await apiClient.post<unknown>(API_ENDPOINTS.CART.APPLY_COUPON, cartDto);
    return unwrapResponse<unknown>(response, 'Failed to apply coupon.');
  },

  async removeCoupon(cartDto: CartCouponPayload): Promise<unknown> {
    const response = await apiClient.post<unknown>(API_ENDPOINTS.CART.REMOVE_COUPON, cartDto);
    return unwrapResponse<unknown>(response, 'Failed to remove coupon.');
  },

  async clearCheckoutCart(cartHeaderId: number): Promise<unknown> {
    const response = await apiClient.post<unknown>(API_ENDPOINTS.CART.CLEAR_CHECKOUT, cartHeaderId);
    return unwrapResponse<unknown>(response, 'Failed to clear cart after checkout.');
  },
};
