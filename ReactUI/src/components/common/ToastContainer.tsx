import { Toast as BsToast, ToastContainer as BsToastContainer } from 'react-bootstrap';
import { useNotifications } from '@/features/dashboard/hooks/useNotifications';

export function ToastContainer() {
  const { toasts, dismiss } = useNotifications();

  return (
    <BsToastContainer position="bottom-end" className="p-3 position-fixed" style={{ zIndex: 1080 }}>
      {toasts.map((toast) => (
        <BsToast
          key={toast.id}
          bg={toast.variant}
          onClose={() => dismiss(toast.id)}
          delay={3500}
          autohide
        >
          <BsToast.Header closeButton>
            <strong className="me-auto">{toast.title}</strong>
          </BsToast.Header>
          <BsToast.Body className={toast.variant === 'warning' ? 'text-dark' : 'text-white'}>
            {toast.message}
          </BsToast.Body>
        </BsToast>
      ))}
    </BsToastContainer>
  );
}
