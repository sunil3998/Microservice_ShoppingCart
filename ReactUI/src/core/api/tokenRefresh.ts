import axios from 'axios';
import { ENV_CONFIG } from '../config/envConfig';
import { API_ENDPOINTS } from '../constants/appConstants';
import { storageUtils } from '../utils/storageUtils';
import { normalizeApiResponse } from '@/shared/models/apiModels';
import type { RefreshTokenResponse } from '@/shared/types/contracts';

interface QueueEntry {
  resolve: (token: string) => void;
  reject: (reason: unknown) => void;
}

let isRefreshing = false;
let pendingQueue: QueueEntry[] = [];
let unauthorizedHandler: (() => void) | null = null;

export function registerUnauthorizedHandler(handler: () => void): void {
  unauthorizedHandler = handler;
}

export function notifyUnauthorized(): void {
  storageUtils.clearAuthSession();
  if (unauthorizedHandler) {
    unauthorizedHandler();
  }
}

function flushQueue(error: unknown, newToken: string | null = null): void {
  pendingQueue.forEach(({ resolve, reject }) => {
    if (error || !newToken) {
      reject(error ?? new Error('Token refresh failed.'));
    } else {
      resolve(newToken);
    }
  });
  pendingQueue = [];
}

async function requestRefreshToken(): Promise<string> {
  const refreshToken = storageUtils.getRefreshToken();
  if (!refreshToken) {
    throw new Error('No refresh token available.');
  }

  const authOrigin = ENV_CONFIG.authBaseUrl || ENV_CONFIG.gatewayBaseUrl;
  const response = await axios.post<unknown>(
    `${authOrigin}${API_ENDPOINTS.AUTH.REFRESH_TOKEN}`,
    { refreshToken },
    { timeout: ENV_CONFIG.requestTimeoutMs },
  );

  const normalized = normalizeApiResponse<RefreshTokenResponse>(response.data);
  const token =
    normalized.result?.token ||
    (response.data as Partial<RefreshTokenResponse> | undefined)?.token;

  if (!token) {
    throw new Error('Refresh token response did not include an access token.');
  }

  storageUtils.setAccessToken(token);
  if (normalized.result?.refreshToken) {
    storageUtils.setRefreshToken(normalized.result.refreshToken);
  }
  return token;
}

export async function refreshAccessTokenQueued(): Promise<string> {
  if (isRefreshing) {
    return new Promise<string>((resolve, reject) => {
      pendingQueue.push({ resolve, reject });
    });
  }

  isRefreshing = true;
  try {
    const newToken = await requestRefreshToken();
    flushQueue(null, newToken);
    return newToken;
  } catch (error: unknown) {
    flushQueue(error, null);
    notifyUnauthorized();
    throw error;
  } finally {
    isRefreshing = false;
  }
}
