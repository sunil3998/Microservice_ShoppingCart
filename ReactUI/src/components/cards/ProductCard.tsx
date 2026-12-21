import { memo } from 'react';
import { Badge, Card } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { calculateDiscountPercent, formatCurrency } from '@/core/utils/formatUtils';
import type { Product } from '@/shared/types/contracts';
import { Button } from '../common/Button';
import { Rating } from '../common/Rating';

const PLACEHOLDER_IMG = 'https://placehold.co/360x280?text=ShopKart';

export interface ProductCardProps {
  readonly product: Product;
  readonly isWishlisted?: boolean;
  readonly onAddToCart?: (product: Product) => void;
  readonly onToggleWishlist?: (product: Product) => void;
}

export const ProductCard = memo(function ProductCard({
  product,
  isWishlisted = false,
  onAddToCart,
  onToggleWishlist,
}: ProductCardProps) {
  const discount = calculateDiscountPercent(product.originalPrice, product.price);

  return (
    <Card className="h-100 border-0 shadow-sm sk-card-hover position-relative">
      {onToggleWishlist && (
        <button
          type="button"
          onClick={() => onToggleWishlist(product)}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="btn btn-light btn-sm rounded-circle position-absolute top-0 end-0 m-2 shadow-sm"
        >
          <i
            className={`bi ${isWishlisted ? 'bi-heart-fill text-danger' : 'bi-heart text-secondary'}`}
            aria-hidden="true"
          />
        </button>
      )}

      <Link to={`/products/${product.id}`} className="text-decoration-none text-dark">
        <div className="p-3 text-center bg-white" style={{ height: '200px' }}>
          <Card.Img
            variant="top"
            src={product.imageUrl || PLACEHOLDER_IMG}
            alt={product.name}
            className="h-100 w-auto mw-100"
            style={{ objectFit: 'contain' }}
          />
        </div>
      </Link>

      <Card.Body className="d-flex flex-column pt-2">
        <div className="small text-muted mb-1">{product.categoryName || 'General'}</div>
        <Link
          to={`/products/${product.id}`}
          className="text-decoration-none text-dark fw-semibold sk-line-clamp-2 mb-2"
        >
          {product.name}
        </Link>

        <div className="mb-2">
          <Rating value={product.rating || 4.4} count={product.reviewCount ?? 128} />
        </div>

        <div className="d-flex align-items-baseline gap-2 mb-3 mt-auto">
          <span className="fs-5 fw-bold text-dark">{formatCurrency(product.price)}</span>
          {discount > 0 && (
            <>
              <span className="text-muted text-decoration-line-through small">
                {formatCurrency(product.originalPrice)}
              </span>
              <Badge bg="success" className="small">
                {discount}% off
              </Badge>
            </>
          )}
        </div>

        {onAddToCart && (
          <Button
            size="sm"
            className="sk-btn-primary w-100 fw-semibold"
            onClick={() => onAddToCart(product)}
          >
            <i className="bi bi-cart-plus me-1" aria-hidden="true" />
            Add to Cart
          </Button>
        )}
      </Card.Body>
    </Card>
  );
});
