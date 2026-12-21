import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ToastVariant } from '@/shared/enums/appEnums';
import type { ToastMessage } from '@/shared/types/contracts';

export interface NotificationState {
  toasts: ToastMessage[];
}

export interface AddToastPayload {
  message: string;
  title?: string;
  variant?: ToastVariant;
}

let nextToastId = 1;

const initialState: NotificationState = {
  toasts: [],
};

const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    addToast(state, action: PayloadAction<AddToastPayload>) {
      const { message, title = 'Notification', variant = 'info' } = action.payload;
      if (!message) return;
      state.toasts.push({
        id: nextToastId++,
        title,
        message,
        variant,
      });
    },
    dismissToast(state, action: PayloadAction<number>) {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
  },
});

export const { addToast, dismissToast } = notificationSlice.actions;
export const selectToasts = (state: { notifications: NotificationState }): ToastMessage[] =>
  state.notifications.toasts;
export default notificationSlice.reducer;
