import { STORAGE_KEYS } from '../constants/appConstants';

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage may be unavailable in restricted contexts
  }
}

function safeRemove(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage removal errors
  }
}

export const storageUtils = {
  getAccessToken: (): string | null => safeGet(STORAGE_KEYS.ACCESS_TOKEN),
  setAccessToken: (token: string | null | undefined): void =>
    token ? safeSet(STORAGE_KEYS.ACCESS_TOKEN, token) : safeRemove(STORAGE_KEYS.ACCESS_TOKEN),
  getRefreshToken: (): string | null => safeGet(STORAGE_KEYS.REFRESH_TOKEN),
  setRefreshToken: (token: string | null | undefined): void =>
    token ? safeSet(STORAGE_KEYS.REFRESH_TOKEN, token) : safeRemove(STORAGE_KEYS.REFRESH_TOKEN),
  getJson: <T>(key: string, fallback: T): T => {
    const raw = safeGet(key);
    if (!raw) return fallback;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  },
  setJson: <T>(key: string, value: T): void => safeSet(key, JSON.stringify(value)),
  remove: safeRemove,
  clearAuthSession: (): void => {
    safeRemove(STORAGE_KEYS.ACCESS_TOKEN);
    safeRemove(STORAGE_KEYS.REFRESH_TOKEN);
    safeRemove(STORAGE_KEYS.USER);
  },
};
