import { memo } from 'react';
import { Card } from 'react-bootstrap';
import { formatOrderDate } from '@/core/utils/formatUtils';
import type { ProductReview } from '@/shared/types/contracts';
import { Rating } from '../common/Rating';

export interface ReviewCardProps {
  readonly review: ProductReview;
}

export const ReviewCard = memo(function ReviewCard({ review }: ReviewCardProps) {
  return (
    <Card className="border-0 shadow-sm mb-3">
      <Card.Body>
        <div className="d-flex justify-content-between align-items-center mb-2">
          <div className="d-flex align-items-center gap-2">
            <Rating value={review.rating} />
            <span className="fw-semibold">{review.title || 'Verified Purchase'}</span>
          </div>
          <small className="text-muted">{formatOrderDate(review.createdAt)}</small>
        </div>
        <p className="mb-2 text-secondary">{review.comment}</p>
        <small className="text-muted fw-medium">By {review.author || 'ShopKart Customer'}</small>
      </Card.Body>
    </Card>
  );
});
