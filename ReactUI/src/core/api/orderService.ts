import type { Cart, OrderHeader } from '@/shared/types/contracts';
import { API_ENDPOINTS } from '../constants/appConstants';
import { apiClient, unwrapResponse } from './apiClient';

export const orderService = {
  async getAll(userId = ''): Promise<OrderHeader[]> {
    const response = await apiClient.get<unknown>(API_ENDPOINTS.ORDERS.GET_ALL, {
      params: userId ? { userId } : undefined,
    });
    const result = unwrapResponse<OrderHeader[]>(response, 'Failed to fetch orders.');
    return Array.isArray(result) ? result : [];
  },

  async getById(orderId: number | string): Promise<OrderHeader | null> {
    const numericId = Number(orderId);
    if (!Number.isFinite(numericId) || numericId <= 0) {
      throw new Error('A valid order ID is required.');
    }
    const response = await apiClient.get<unknown>(API_ENDPOINTS.ORDERS.GET_BY_ID(numericId));
    return unwrapResponse<OrderHeader>(response, 'Order not found.');
  },

  async createOrder(cartDto: Cart): Promise<OrderHeader | null> {
    const response = await apiClient.post<unknown>(API_ENDPOINTS.ORDERS.CREATE, cartDto);
    return unwrapResponse<OrderHeader>(response, 'Failed to create order.');
  },

  async updateStatus(orderId: number | string, newStatus: string): Promise<unknown> {
    const response = await apiClient.put<unknown>(
      API_ENDPOINTS.ORDERS.UPDATE_STATUS(orderId),
      JSON.stringify(newStatus),
    );
    return unwrapResponse<unknown>(response, 'Failed to update order status.');
  },
};
