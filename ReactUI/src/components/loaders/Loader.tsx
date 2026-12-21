import { memo } from 'react';
import { Spinner } from 'react-bootstrap';

export interface LoaderProps {
  readonly message?: string;
  readonly fullPage?: boolean;
}

export const Loader = memo(function Loader({
  message = 'Loading...',
  fullPage = false,
}: LoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`d-flex flex-column align-items-center justify-content-center ${
        fullPage ? 'min-vh-50 py-5' : 'py-4'
      }`}
    >
      <Spinner animation="border" variant="primary" />
      {message && <span className="mt-2 text-muted small">{message}</span>}
    </div>
  );
});
