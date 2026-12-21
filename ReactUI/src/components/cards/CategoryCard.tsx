import { memo, type KeyboardEvent } from 'react';
import { Card } from 'react-bootstrap';
import type { Category } from '@/shared/types/contracts';

export interface CategoryCardProps {
  readonly category: Category;
  readonly onSelect?: (category: Category) => void;
}

export const CategoryCard = memo(function CategoryCard({
  category,
  onSelect,
}: CategoryCardProps) {
  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect?.(category);
    }
  };

  return (
    <Card
      role="button"
      tabIndex={0}
      onClick={() => onSelect?.(category)}
      onKeyDown={handleKeyDown}
      className="h-100 border-0 shadow-sm text-center sk-card-hover cursor-pointer"
    >
      <Card.Body className="d-flex flex-column align-items-center justify-content-center py-3">
        <div
          className="rounded-circle d-flex align-items-center justify-content-center mb-2 bg-primary bg-opacity-10 text-primary"
          style={{ width: '56px', height: '56px' }}
        >
          <i className={`bi ${category.icon || 'bi-grid'} fs-4`} aria-hidden="true" />
        </div>
        <div className="fw-semibold small text-dark">{category.name}</div>
        {category.tagline && (
          <div className="text-muted" style={{ fontSize: '0.75rem' }}>
            {category.tagline}
          </div>
        )}
      </Card.Body>
    </Card>
  );
});
