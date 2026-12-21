import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Card, Col, Container, Form, InputGroup, Row } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import {
  Breadcrumb,
  Button,
  CartSummary,
  EmptyState,
  Loader,
} from '@/components';
import { ROUTE_PATHS } from '@/core/constants/appConstants';
import { formatCurrency } from '@/core/utils/formatUtils';
import { useCart } from '@/features/cart/hooks/useCart';

export function CartPage() {
  const navigate = useNavigate();
  const {
    cartHeader,
    cartDetails,
    itemCount,
    isLoading,
    loadCart,
    addOrUpdateItem,
    removeItem,
    applyCoupon,
    removeCoupon,
  } = useCart();
  const [couponInput, setCouponInput] = useState<string>('');

  useEffect(() => {
    loadCart().catch(() => {});
  }, [loadCart]);

  const handleApplyCoupon = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    await applyCoupon(couponInput.trim());
    setCouponInput('');
  };

  const handleCouponChange = (e: ChangeEvent<HTMLInputElement>) => {
    setCouponInput(e.target.value);
  };

  if (isLoading) return <Loader message="Loading your cart..." fullPage />;

  return (
    <Container className="py-4">
      <Breadcrumb items={[{ label: 'Home', to: ROUTE_PATHS.HOME }, { label: 'Cart' }]} />

      {cartDetails.length === 0 ? (
        <EmptyState
          icon="bi-cart-x"
          title="Your cart is empty!"
          description="Add items to your cart to continue shopping."
          actionLabel="Shop Now"
          onAction={() => navigate(ROUTE_PATHS.PRODUCTS)}
        />
      ) : (
        <Row className="g-4">
          <Col lg={8}>
            <Card className="border-0 shadow-sm">
              <Card.Header className="bg-white py-3 fw-bold">
                My Cart ({itemCount})
              </Card.Header>
              <Card.Body className="divide-y">
                {cartDetails.map((item) => (
                  <Row key={item.id} className="align-items-center py-3 border-bottom g-3">
                    <Col xs={3} sm={2} className="text-center">
                      <img
                        src={item.product?.imageUrl || 'https://placehold.co/120x120?text=Item'}
                        alt={item.product?.name || 'Product'}
                        className="img-fluid rounded"
                        style={{ maxHeight: '80px', objectFit: 'contain' }}
                      />
                    </Col>
                    <Col xs={9} sm={6}>
                      <h6 className="fw-semibold mb-1">
                        {item.product?.name || `Product #${item.productId}`}
                      </h6>
                      <div className="text-muted small mb-1">{item.product?.categoryName}</div>
                      <div className="fw-bold">{formatCurrency(item.product?.price || 0)}</div>
                    </Col>
                    <Col xs={12} sm={4} className="d-flex align-items-center justify-content-sm-end gap-2">
                      <Button
                        size="sm"
                        variant="outline-secondary"
                        aria-label="Increase quantity"
                        onClick={() => void addOrUpdateItem(item.productId, 1)}
                      >
                        +1
                      </Button>
                      <span className="px-2 fw-semibold">Qty: {item.count}</span>
                      <Button
                        size="sm"
                        variant="outline-danger"
                        aria-label="Remove item"
                        onClick={() => void removeItem(item.id)}
                      >
                        Remove
                      </Button>
                    </Col>
                  </Row>
                ))}
              </Card.Body>
            </Card>
          </Col>

          <Col lg={4}>
            <Card className="border-0 shadow-sm mb-3">
              <Card.Body>
                <Form onSubmit={(e) => void handleApplyCoupon(e)}>
                  <Form.Label htmlFor="coupon-code" className="fw-semibold small">
                    Have a Coupon Code?
                  </Form.Label>
                  <InputGroup>
                    <Form.Control
                      id="coupon-code"
                      value={couponInput}
                      onChange={handleCouponChange}
                      placeholder="Enter coupon code"
                      aria-label="Coupon code"
                    />
                    <Button type="submit" variant="outline-primary">
                      Apply
                    </Button>
                  </InputGroup>
                </Form>
                {cartHeader?.couponCode && (
                  <div className="d-flex justify-content-between align-items-center mt-2 small text-success">
                    <span>Applied: {cartHeader.couponCode}</span>
                    <button
                      type="button"
                      className="btn btn-link btn-sm text-danger p-0"
                      onClick={() => void removeCoupon()}
                    >
                      Remove
                    </button>
                  </div>
                )}
              </Card.Body>
            </Card>

            <CartSummary
              itemCount={itemCount}
              cartTotal={cartHeader?.cartTotal || 0}
              discount={cartHeader?.discount || 0}
              couponCode={cartHeader?.couponCode || ''}
            >
              <Button
                className="sk-btn-cta w-100 fw-semibold py-2"
                onClick={() => navigate(ROUTE_PATHS.CHECKOUT)}
              >
                Place Order
              </Button>
            </CartSummary>
          </Col>
        </Row>
      )}
    </Container>
  );
}

export default CartPage;
