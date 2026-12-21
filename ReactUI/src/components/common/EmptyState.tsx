import { memo } from 'react';
import { Card } from 'react-bootstrap';
import { Button } from './Button';

export interface EmptyStateProps {
  readonly icon?: string;
  readonly title?: string;
  readonly description?: string;
  readonly actionLabel?: string;
  readonly onAction?: () => void;
}

export const EmptyState = memo(function EmptyState({
  icon = 'bi-inbox',
  title = 'Nothing here yet',
  description = '',
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <Card className="border-0 shadow-sm text-center py-5 px-3">
      <Card.Body>
        <i className={`bi ${icon} display-4 text-muted`} aria-hidden="true" />
        <h5 className="mt-3 fw-semibold">{title}</h5>
        {description && <p className="text-muted mb-3">{description}</p>}
        {actionLabel && onAction && (
          <Button onClick={onAction} className="sk-btn-primary">
            {actionLabel}
          </Button>
        )}
      </Card.Body>
    </Card>
  );
});
