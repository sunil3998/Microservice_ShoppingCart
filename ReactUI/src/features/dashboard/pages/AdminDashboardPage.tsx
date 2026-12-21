import { useEffect } from 'react';
import { Card, Col, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { ROUTE_PATHS } from '@/core/constants/appConstants';
import { formatCurrency } from '@/core/utils/formatUtils';
import { useCoupons } from '@/features/coupons/hooks/useCoupons';
import { useOrders } from '@/features/orders/hooks/useOrders';
import { useProducts } from '@/features/products/hooks/useProducts';

interface DashboardWidget {
  readonly label: string;
  readonly value: string | number;
  readonly icon: string;
  readonly to: string;
}

export function AdminDashboardPage() {
  const { allProducts, loadProducts } = useProducts();
  const { coupons, loadCoupons } = useCoupons();
  const { orders, loadOrders } = useOrders();

  useEffect(() => {
    void loadProducts();
    void loadCoupons();
    void loadOrders();
  }, [loadCoupons, loadOrders, loadProducts]);

  const totalRevenue = orders.reduce((sum, o) => sum + Number(o.orderTotal || 0), 0);

  const widgets: readonly DashboardWidget[] = [
    {
      label: 'Total Products',
      value: allProducts.length,
      icon: 'bi-box-seam',
      to: ROUTE_PATHS.ADMIN_PRODUCTS,
    },
    {
      label: 'Active Coupons',
      value: coupons.filter((c) => c.isActive).length,
      icon: 'bi-ticket-perforated',
      to: ROUTE_PATHS.ADMIN_COUPONS,
    },
    {
      label: 'Total Orders',
      value: orders.length,
      icon: 'bi-receipt',
      to: ROUTE_PATHS.ADMIN_ORDERS,
    },
    {
      label: 'Total Revenue',
      value: formatCurrency(totalRevenue),
      icon: 'bi-currency-rupee',
      to: ROUTE_PATHS.ADMIN_ORDERS,
    },
  ];

  return (
    <div>
      <h4 className="fw-bold mb-4">Admin Dashboard</h4>
      <Row className="g-3">
        {widgets.map((widget) => (
          <Col key={widget.label} md={6} lg={3}>
            <Card className="border-0 shadow-sm h-100">
              <Card.Body className="d-flex justify-content-between align-items-center">
                <div>
                  <div className="small text-muted">{widget.label}</div>
                  <h3 className="fw-bold mb-1">{widget.value}</h3>
                  <Link to={widget.to} className="small text-decoration-none">
                    Manage &rarr;
                  </Link>
                </div>
                <i className={`bi ${widget.icon} fs-1 text-primary opacity-75`} aria-hidden="true" />
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  );
}

export default AdminDashboardPage;
