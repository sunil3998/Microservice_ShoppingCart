import type { InternalAxiosRequestConfig } from 'axios';

export interface RetryableAxiosRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
  _retriedTransient?: boolean;
}

export interface NormalizedApiError {
  readonly status: number | null;
  readonly message: string;
  readonly isNetworkError: boolean;
  readonly isUnauthorized: boolean;
  readonly isForbidden: boolean;
}
