import { useCallback } from 'react';
import type { ToastVariant } from '@/shared/enums/appEnums';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { addToast, dismissToast, selectToasts } from '../store/notificationSlice';

export function useNotifications() {
  const dispatch = useAppDispatch();
  const toasts = useAppSelector(selectToasts);

  const notify = useCallback(
    (message: string, variant: ToastVariant = 'info', title = 'ShopKart') => {
      dispatch(addToast({ message, variant, title }));
    },
    [dispatch],
  );

  const dismiss = useCallback(
    (id: number) => dispatch(dismissToast(id)),
    [dispatch],
  );

  return { toasts, notify, dismiss };
}
