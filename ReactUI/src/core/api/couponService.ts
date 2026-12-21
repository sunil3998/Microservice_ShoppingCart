import type { Coupon, CouponRequest } from '@/shared/types/contracts';
import { API_ENDPOINTS } from '../constants/appConstants';
import { apiClient, unwrapResponse } from './apiClient';

function toCouponPayload(coupon: CouponRequest) {
  return {
    id: coupon.id ?? 0,
    title: coupon.title.trim(),
    type: coupon.type.trim(),
    discount: Number(coupon.discount),
    minimumAmount: Number(coupon.minimumAmount),
    couponPicture: '',
    isActive: coupon.isActive,
  };
}

export const couponService = {
  async getAll(): Promise<Coupon[]> {
    const response = await apiClient.get<unknown>(API_ENDPOINTS.COUPONS.GET_ALL);
    const result = unwrapResponse<Coupon[]>(response, 'Failed to load coupons.');
    return Array.isArray(result) ? result : [];
  },

  async getById(id: number | string): Promise<Coupon | null> {
    const numericId = Number(id);
    if (!Number.isFinite(numericId) || numericId <= 0) {
      throw new Error('A valid coupon ID is required.');
    }
    const response = await apiClient.get<unknown>(API_ENDPOINTS.COUPONS.GET_BY_ID(numericId));
    return unwrapResponse<Coupon>(response, 'Coupon not found.');
  },

  async getByCode(couponCode: string): Promise<Coupon | null> {
    const response = await apiClient.get<unknown>(API_ENDPOINTS.COUPONS.GET_BY_CODE, {
      params: { couponCode },
    });
    return unwrapResponse<Coupon>(response, 'Coupon not found.');
  },

  async create(coupon: CouponRequest): Promise<Coupon | null> {
    const response = await apiClient.post<unknown>(
      API_ENDPOINTS.COUPONS.CREATE,
      toCouponPayload(coupon),
    );
    return unwrapResponse<Coupon>(response, 'Failed to create coupon.');
  },

  async update(coupon: CouponRequest): Promise<Coupon | null> {
    if (!coupon.id || coupon.id <= 0) {
      throw new Error('A valid coupon ID is required for update.');
    }
    const response = await apiClient.put<unknown>(
      API_ENDPOINTS.COUPONS.UPDATE,
      toCouponPayload(coupon),
    );
    return unwrapResponse<Coupon>(response, 'Failed to update coupon.');
  },

  async remove(id: number): Promise<Coupon | null> {
    if (!Number.isFinite(id) || id <= 0) {
      throw new Error('A valid coupon ID is required.');
    }
    const response = await apiClient.delete<unknown>(API_ENDPOINTS.COUPONS.DELETE(id));
    return unwrapResponse<Coupon>(response, 'Failed to delete coupon.');
  },
};
