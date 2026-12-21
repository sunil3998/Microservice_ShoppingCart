import { useEffect, type ChangeEvent } from 'react';
import { Form } from 'react-bootstrap';
import { Loader, Table, type TableColumn } from '@/components';
import { formatCurrency, formatOrderDate } from '@/core/utils/formatUtils';
import { useNotifications } from '@/features/dashboard/hooks/useNotifications';
import { useOrders } from '@/features/orders/hooks/useOrders';
import { ORDER_STATUS } from '@/shared/enums/appEnums';
import type { OrderHeader } from '@/shared/types/contracts';

const STATUS_OPTIONS: readonly string[] = Object.values(ORDER_STATUS);

export function AdminOrdersPage() {
  const { orders, isLoading, loadOrders, changeOrderStatus } = useOrders();
  const { notify } = useNotifications();

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const handleStatusChange = async (orderId: number, nextStatus: string) => {
    await changeOrderStatus(orderId, nextStatus);
    notify(`Order #${orderId} updated to ${nextStatus}.`, 'success');
  };

  const columns: readonly TableColumn<OrderHeader>[] = [
    { key: 'orderHeaderId', header: 'Order #', render: (r) => `#${r.orderHeaderId}` },
    { key: 'name', header: 'Customer' },
    { key: 'orderTime', header: 'Date', render: (r) => formatOrderDate(r.orderTime) },
    { key: 'orderTotal', header: 'Total', render: (r) => formatCurrency(r.orderTotal) },
    {
      key: 'orderStatus',
      header: 'Status',
      render: (r) => (
        <Form.Select
          size="sm"
          aria-label={`Order ${r.orderHeaderId} status`}
          value={r.orderStatus || ORDER_STATUS.PENDING}
          onChange={(e: ChangeEvent<HTMLSelectElement>) =>
            void handleStatusChange(r.orderHeaderId, e.target.value)
          }
        >
          {STATUS_OPTIONS.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </Form.Select>
      ),
    },
  ];

  return (
    <div>
      <h4 className="fw-bold mb-4">Manage Orders</h4>
      {isLoading ? (
        <Loader message="Loading orders..." />
      ) : (
        <Table<OrderHeader> columns={columns} rows={orders} keyField="orderHeaderId" />
      )}
    </div>
  );
}

export default AdminOrdersPage;
