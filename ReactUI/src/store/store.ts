import { configureStore } from '@reduxjs/toolkit';
import { registerApiErrorHandler, registerUnauthorizedHandler } from '@/core/api/apiClient';
import { logoutUser } from '@/features/auth/store/authSlice';
import { addToast } from '@/features/dashboard/store/notificationSlice';
import { rootReducer } from './rootReducer';

export type RootState = ReturnType<typeof rootReducer>;

export function createAppStore(preloadedState?: Partial<RootState>) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
  });
}

export const store = createAppStore();

registerUnauthorizedHandler(() => {
  store.dispatch(logoutUser());
});

registerApiErrorHandler((message, status) => {
  const title =
    status === 403
      ? 'Access Denied'
      : status === 401
        ? 'Session Expired'
        : 'Request Error';
  store.dispatch(addToast({ title, message, variant: 'danger' }));
});
