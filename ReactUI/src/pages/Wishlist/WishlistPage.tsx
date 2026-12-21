import { Col, Container, Row } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { Breadcrumb, EmptyState, ProductCard } from '@/components';
import { ROUTE_PATHS } from '@/core/constants/appConstants';
import { useCart } from '@/features/cart/hooks/useCart';
import { useWishlist } from '@/features/wishlist/hooks/useWishlist';

export function WishlistPage() {
  const navigate = useNavigate();
  const { items, toggleItem } = useWishlist();
  const { addOrUpdateItem } = useCart();

  return (
    <Container className="py-4">
      <Breadcrumb items={[{ label: 'Home', to: ROUTE_PATHS.HOME }, { label: 'Wishlist' }]} />
      <h4 className="fw-bold mb-4">My Wishlist ({items.length})</h4>

      {items.length === 0 ? (
        <EmptyState
          icon="bi-heart"
          title="Your wishlist is empty"
          description="Save items you like so you can revisit or buy them anytime."
          actionLabel="Explore Products"
          onAction={() => navigate(ROUTE_PATHS.PRODUCTS)}
        />
      ) : (
        <Row className="g-3">
          {items.map((product) => (
            <Col key={product.id} xs={12} sm={6} md={4} lg={3}>
              <ProductCard
                product={product}
                isWishlisted
                onAddToCart={(item) => void addOrUpdateItem(item.id, 1)}
                onToggleWishlist={toggleItem}
              />
            </Col>
          ))}
        </Row>
      )}
    </Container>
  );
}

export default WishlistPage;
