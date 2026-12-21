import axios, { type AxiosInstance, type AxiosResponse } from 'axios';
import { normalizeApiResponse } from '@/shared/models/apiModels';
import { extractErrorMessage } from '../utils/errorUtils';
import { storageUtils } from '../utils/storageUtils';
import { API_CLIENT_CONFIG } from './apiConfig';
import type { RetryableAxiosRequestConfig } from './apiTypes';
import {
  notifyUnauthorized,
  refreshAccessTokenQueued,
  registerUnauthorizedHandler,
} from './tokenRefresh';

export { registerUnauthorizedHandler };

type ApiErrorHandler = (message: string, status: number | null) => void;
let apiErrorHandler: ApiErrorHandler | null = null;

export function registerApiErrorHandler(handler: ApiErrorHandler): void {
  apiErrorHandler = handler;
}

function notifyApiError(error: unknown, status: number | null): void {
  if (!apiErrorHandler) return;
  const message =
    status === 403
      ? 'You do not have permission to perform this action.'
      : extractErrorMessage(error, 'Request failed. Please try again.');
  apiErrorHandler(message, status);
}

function attachInterceptors(instance: AxiosInstance): AxiosInstance {
  instance.interceptors.request.use(
    (config) => {
      const token = storageUtils.getAccessToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error: unknown) => Promise.reject(error),
  );

  instance.interceptors.response.use(
    (response) => response,
    async (error: unknown) => {
      if (!axios.isAxiosError(error)) {
        return Promise.reject(error);
      }

      const originalRequest = (error.config || {}) as RetryableAxiosRequestConfig;
      const status = error.response?.status;
      const isAuthEndpoint = String(originalRequest.url || '').includes('/api/AuthApi/');

      const isRetryableGet =
        String(originalRequest.method || '').toLowerCase() === 'get' &&
        (!status || [502, 503, 504].includes(status)) &&
        !originalRequest._retriedTransient;

      if (isRetryableGet) {
        originalRequest._retriedTransient = true;
        return instance(originalRequest);
      }

      if (status === 401 && !originalRequest._retry && !isAuthEndpoint) {
        if (!storageUtils.getRefreshToken()) {
          notifyUnauthorized();
          notifyApiError(error, status);
          return Promise.reject(error);
        }

        originalRequest._retry = true;
        try {
          const newToken = await refreshAccessTokenQueued();
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return instance(originalRequest);
        } catch (refreshError: unknown) {
          notifyApiError(refreshError, 401);
          return Promise.reject(refreshError);
        }
      }

      if (import.meta.env.DEV) {
        console.error('[API Error]', originalRequest.url, status, extractErrorMessage(error));
      }

      notifyApiError(error, status ?? null);
      return Promise.reject(error);
    },
  );

  return instance;
}

function createApiClient(baseURL: string): AxiosInstance {
  const client = axios.create({
    baseURL,
    timeout: API_CLIENT_CONFIG.timeoutMs,
    headers: API_CLIENT_CONFIG.defaultHeaders,
  });
  return attachInterceptors(client);
}

const resolvedAuthUrl = API_CLIENT_CONFIG.authBaseUrl || API_CLIENT_CONFIG.gatewayBaseUrl;

export const apiClient: AxiosInstance = createApiClient(API_CLIENT_CONFIG.gatewayBaseUrl);
export const authClient: AxiosInstance =
  resolvedAuthUrl && resolvedAuthUrl !== API_CLIENT_CONFIG.gatewayBaseUrl
    ? createApiClient(resolvedAuthUrl)
    : apiClient;

export function unwrapResponse<T>(
  axiosResponse: AxiosResponse<unknown>,
  fallbackError = 'Request failed.',
): T | null {
  const normalized = normalizeApiResponse<T>(axiosResponse.data);
  if (!normalized.isSuccess) {
    throw new Error(normalized.message || fallbackError);
  }
  return normalized.result;
}
