import type { AxiosError } from 'axios';
import { extractErrorMessage } from '../utils/errorUtils';
import type { NormalizedApiError } from './apiTypes';

export class ApiClientError extends Error {
  public readonly status: number | null;
  public readonly isNetworkError: boolean;
  public readonly isUnauthorized: boolean;
  public readonly isForbidden: boolean;

  constructor(details: NormalizedApiError) {
    super(details.message);
    this.name = 'ApiClientError';
    this.status = details.status;
    this.isNetworkError = details.isNetworkError;
    this.isUnauthorized = details.isUnauthorized;
    this.isForbidden = details.isForbidden;
  }
}

export function normalizeAxiosError(error: unknown): ApiClientError {
  const axiosError = error as AxiosError | undefined;
  const status = axiosError?.response?.status ?? null;
  const message = extractErrorMessage(error, 'Request failed. Please try again.');

  return new ApiClientError({
    status,
    message,
    isNetworkError: !axiosError?.response,
    isUnauthorized: status === 401,
    isForbidden: status === 403,
  });
}
