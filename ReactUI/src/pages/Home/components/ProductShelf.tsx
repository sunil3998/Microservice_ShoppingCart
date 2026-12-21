import { memo } from 'react';
import { Card, Col, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { Loader, ProductCard } from '@/components';
import { ROUTE_PATHS } from '@/core/constants/appConstants';
import type { Product } from '@/shared/types/contracts';

export interface ProductShelfProps {
  readonly title: string;
  readonly subtitle?: string;
  readonly products: readonly Product[];
  readonly isLoading?: boolean;
  readonly error?: string | null;
  readonly isAuthenticated?: boolean;
  readonly isInWishlist?: (productId: number) => boolean;
  readonly onAddToCart?: (product: Product) => void;
  readonly onToggleWishlist?: (product: Product) => void;
}

export const ProductShelf = memo(function ProductShelf({
  title,
  subtitle,
  products = [],
  isLoading = false,
  error = null,
  isAuthenticated = false,
  isInWishlist,
  onAddToCart,
  onToggleWishlist,
}: ProductShelfProps) {
  return (
    <Card className="border-0 shadow-sm mb-4">
      <Card.Header className="bg-white d-flex justify-content-between align-items-center py-3">
        <div>
          <h5 className="mb-0 fw-bold">{title}</h5>
          {subtitle && <small className="text-muted">{subtitle}</small>}
        </div>
        <Link to={ROUTE_PATHS.PRODUCTS} className="btn btn-sm sk-btn-primary fw-semibold">
          View All
        </Link>
      </Card.Header>
      <Card.Body>
        {isLoading ? (
          <Loader message={`Loading ${title.toLowerCase()}...`} />
        ) : products.length === 0 ? (
          <div className="text-center py-4 text-muted">
            {!isAuthenticated ? (
              <span>
                <Link to={ROUTE_PATHS.LOGIN} className="fw-semibold text-decoration-none">
                  Sign in
                </Link>{' '}
                to load live products from the ASP.NET Core Product microservice.
              </span>
            ) : (
              <span>{error || 'No products available in this section yet.'}</span>
            )}
          </div>
        ) : (
          <Row className="g-3">
            {products.map((product) => (
              <Col key={product.id} xs={12} sm={6} md={4} lg={3}>
                <ProductCard
                  product={product}
                  isWishlisted={isInWishlist?.(product.id)}
                  onAddToCart={onAddToCart}
                  onToggleWishlist={onToggleWishlist}
                />
              </Col>
            ))}
          </Row>
        )}
      </Card.Body>
    </Card>
  );
});
