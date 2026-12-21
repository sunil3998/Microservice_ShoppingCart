import { useEffect } from 'react';
import { Badge, Container } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { Breadcrumb, EmptyState, Loader, Table, type TableColumn } from '@/components';
import { ROUTE_PATHS } from '@/core/constants/appConstants';
import { formatCurrency, formatOrderDate } from '@/core/utils/formatUtils';
import { useOrders } from '@/features/orders/hooks/useOrders';
import type { OrderHeader } from '@/shared/types/contracts';

export function OrdersPage() {
  const navigate = useNavigate();
  const { orders, isLoading, loadOrders } = useOrders();

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const columns: readonly TableColumn<OrderHeader>[] = [
    { key: 'orderHeaderId', header: 'Order #', render: (r) => `#${r.orderHeaderId}` },
    { key: 'orderTime', header: 'Date', render: (r) => formatOrderDate(r.orderTime) },
    { key: 'name', header: 'Recipient', render: (r) => r.name || 'Customer' },
    { key: 'orderTotal', header: 'Total', render: (r) => formatCurrency(r.orderTotal) },
    {
      key: 'orderStatus',
      header: 'Status',
      render: (r) => <Badge bg="primary">{r.orderStatus || 'Pending'}</Badge>,
    },
  ];

  return (
    <Container className="py-4">
      <Breadcrumb items={[{ label: 'Home', to: ROUTE_PATHS.HOME }, { label: 'My Orders' }]} />
      <h4 className="fw-bold mb-4">My Orders</h4>

      {isLoading ? (
        <Loader message="Loading your orders..." fullPage />
      ) : orders.length === 0 ? (
        <EmptyState
          icon="bi-bag"
          title="No orders found"
          description="You have not placed any orders yet."
          actionLabel="Start Shopping"
          onAction={() => navigate(ROUTE_PATHS.PRODUCTS)}
        />
      ) : (
        <Table<OrderHeader> columns={columns} rows={orders} keyField="orderHeaderId" />
      )}
    </Container>
  );
}

export default OrdersPage;
