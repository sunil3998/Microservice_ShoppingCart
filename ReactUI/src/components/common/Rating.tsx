import { memo } from 'react';
import { Badge } from 'react-bootstrap';

export interface RatingProps {
  readonly value?: number;
  readonly count?: number | null;
}

export const Rating = memo(function Rating({ value = 4.3, count = null }: RatingProps) {
  const safeRating = Number(value) > 0 ? Number(value).toFixed(1) : '4.0';

  return (
    <span className="d-inline-flex align-items-center gap-2">
      <Badge bg="success" className="d-inline-flex align-items-center gap-1 px-2 py-1">
        <span>{safeRating}</span>
        <i className="bi bi-star-fill" aria-hidden="true" />
      </Badge>
      {count !== null && <span className="text-muted small">({count})</span>}
    </span>
  );
});
