import type { ApiResponse, Cart, RawAspNetResponse } from '../types/contracts';

export function normalizeApiResponse<T = unknown>(payload: unknown): ApiResponse<T> {
  if (!payload || typeof payload !== 'object') {
    return { isSuccess: false, result: null, message: 'Invalid server response.' };
  }

  const raw = payload as RawAspNetResponse<T>;
  const isSuccess =
    typeof raw.isSuccess === 'boolean'
      ? raw.isSuccess
      : typeof raw.IsSuccess === 'boolean'
        ? raw.IsSuccess
        : true;

  const result = (raw.result !== undefined ? raw.result : raw.Result ?? null) as T | null;
  const message = raw.message ?? raw.Message ?? '';

  return { isSuccess, result, message };
}

export function createEmptyCart(userId = ''): Cart {
  return {
    cartHeader: {
      id: 0,
      userId,
      couponCode: '',
      discount: 0,
      cartTotal: 0,
      name: '',
      phone: '',
      email: '',
    },
    cartDetails: [],
  };
}
