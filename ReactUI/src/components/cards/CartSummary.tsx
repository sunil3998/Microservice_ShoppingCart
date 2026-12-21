import { memo, type ReactNode } from 'react';
import { Card, ListGroup } from 'react-bootstrap';
import { formatCurrency } from '@/core/utils/formatUtils';

export interface CartSummaryProps {
  readonly itemCount?: number;
  readonly cartTotal?: number;
  readonly discount?: number;
  readonly couponCode?: string | null;
  readonly children?: ReactNode;
}

export const CartSummary = memo(function CartSummary({
  itemCount = 0,
  cartTotal = 0,
  discount = 0,
  couponCode = '',
  children,
}: CartSummaryProps) {
  const subtotal = Number(cartTotal || 0) + Number(discount || 0);

  return (
    <Card className="border-0 shadow-sm">
      <Card.Header className="bg-white fw-semibold text-uppercase text-muted small py-3">
        Price Details
      </Card.Header>
      <ListGroup variant="flush">
        <ListGroup.Item className="d-flex justify-content-between py-2">
          <span>
            Price ({itemCount} {itemCount === 1 ? 'item' : 'items'})
          </span>
          <span>{formatCurrency(subtotal)}</span>
        </ListGroup.Item>
        <ListGroup.Item className="d-flex justify-content-between py-2 text-success">
          <span>Discount {couponCode ? `(${couponCode})` : ''}</span>
          <span>- {formatCurrency(discount)}</span>
        </ListGroup.Item>
        <ListGroup.Item className="d-flex justify-content-between py-2">
          <span>Delivery Charges</span>
          <span className="text-success fw-medium">FREE</span>
        </ListGroup.Item>
        <ListGroup.Item className="d-flex justify-content-between py-3 fw-bold fs-5">
          <span>Total Amount</span>
          <span>{formatCurrency(cartTotal)}</span>
        </ListGroup.Item>
      </ListGroup>
      {children && <Card.Body className="border-top">{children}</Card.Body>}
    </Card>
  );
});
