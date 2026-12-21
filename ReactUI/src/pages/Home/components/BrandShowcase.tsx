import { memo } from 'react';
import { Card, Col, Row } from 'react-bootstrap';

interface BrandItem {
  readonly name: string;
  readonly offer: string;
  readonly icon: string;
}

const FEATURED_BRANDS: readonly BrandItem[] = [
  { name: 'Samsung', offer: 'Up to 30% Off', icon: 'bi-phone' },
  { name: 'Sony', offer: 'Audio Deals', icon: 'bi-headphones' },
  { name: 'Nike', offer: 'Min 25% Off', icon: 'bi-lightning-charge' },
  { name: 'LG', offer: 'Smart Appliances', icon: 'bi-tv' },
  { name: 'Apple', offer: 'No Cost EMI', icon: 'bi-laptop' },
  { name: 'Philips', offer: 'Home Care', icon: 'bi-lamp' },
];

export const BrandShowcase = memo(function BrandShowcase() {
  return (
    <Card className="border-0 shadow-sm mb-4">
      <Card.Header className="bg-white py-3">
        <h5 className="mb-0 fw-bold">Top Featured Brands</h5>
      </Card.Header>
      <Card.Body>
        <Row className="g-3">
          {FEATURED_BRANDS.map((brand) => (
            <Col key={brand.name} xs={6} sm={4} md={2}>
              <div className="border rounded p-3 text-center h-100 bg-light">
                <i className={`bi ${brand.icon} fs-2 text-primary mb-2 d-block`} aria-hidden="true" />
                <div className="fw-bold">{brand.name}</div>
                <small className="text-success fw-semibold">{brand.offer}</small>
              </div>
            </Col>
          ))}
        </Row>
      </Card.Body>
    </Card>
  );
});
