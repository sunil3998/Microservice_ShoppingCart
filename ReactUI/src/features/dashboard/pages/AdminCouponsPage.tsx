import { yupResolver } from '@hookform/resolvers/yup';
import { useEffect, useState } from 'react';
import { Badge, Form } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { Button, Input, Loader, Modal, Select, type SelectOption, Table, type TableColumn } from '@/components';
import { formatCurrency } from '@/core/utils/formatUtils';
import { useCoupons } from '@/features/coupons/hooks/useCoupons';
import { type CouponFormValues, couponSchema } from '@/features/coupons/validation/couponSchema';
import { useNotifications } from '@/features/dashboard/hooks/useNotifications';
import type { Coupon } from '@/shared/types/contracts';

const COUPON_TYPE_OPTIONS: readonly SelectOption[] = [
  { value: 'Flat', label: 'Flat Discount' },
  { value: 'Seasonal', label: 'Seasonal Offer' },
  { value: 'Welcome', label: 'Welcome Offer' },
];

export function AdminCouponsPage() {
  const { coupons, isLoading, loadCoupons, saveCoupon, removeCoupon } = useCoupons();
  const { notify } = useNotifications();
  const [showModal, setShowModal] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<number>(0);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CouponFormValues>({
    resolver: yupResolver(couponSchema),
    defaultValues: {
      title: '',
      type: 'Flat',
      discount: 0,
      minimumAmount: 0,
      isActive: true,
    },
  });

  useEffect(() => {
    void loadCoupons();
  }, [loadCoupons]);

  const openCreateModal = () => {
    setEditingId(0);
    reset({ title: '', type: 'Flat', discount: 0, minimumAmount: 0, isActive: true });
    setShowModal(true);
  };

  const openEditModal = (coupon: Coupon) => {
    setEditingId(coupon.id);
    reset({
      title: coupon.title || '',
      type: coupon.type || 'Flat',
      discount: coupon.discount ?? 0,
      minimumAmount: coupon.minimumAmount ?? 0,
      isActive: coupon.isActive ?? true,
    });
    setShowModal(true);
  };

  const onSubmit = async (values: CouponFormValues) => {
    await saveCoupon({ ...values, id: editingId || undefined });
    notify(editingId ? 'Coupon updated.' : 'Coupon created.', 'success');
    setShowModal(false);
  };

  const handleDelete = async (id: number) => {
    await removeCoupon(id);
    notify('Coupon deleted.', 'info');
  };

  const columns: readonly TableColumn<Coupon>[] = [
    { key: 'id', header: 'ID' },
    { key: 'title', header: 'Code' },
    { key: 'type', header: 'Type' },
    { key: 'discount', header: 'Discount', render: (r) => formatCurrency(r.discount) },
    { key: 'minimumAmount', header: 'Min. Amount', render: (r) => formatCurrency(r.minimumAmount) },
    {
      key: 'isActive',
      header: 'Status',
      render: (r) => (
        <Badge bg={r.isActive ? 'success' : 'secondary'}>
          {r.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="d-flex gap-2">
          <Button size="sm" variant="outline-primary" onClick={() => openEditModal(r)}>
            Edit
          </Button>
          <Button size="sm" variant="outline-danger" onClick={() => void handleDelete(r.id)}>
            Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="fw-bold mb-0">Manage Coupons</h4>
        <Button className="sk-btn-primary" onClick={openCreateModal}>
          + Add Coupon
        </Button>
      </div>

      {isLoading ? (
        <Loader message="Loading coupons..." />
      ) : (
        <Table<Coupon> columns={columns} rows={coupons} keyField="id" />
      )}

      <Modal
        show={showModal}
        onHide={() => setShowModal(false)}
        title={editingId ? 'Edit Coupon' : 'Create Coupon'}
      >
        <Form onSubmit={handleSubmit(onSubmit)} noValidate>
          <Input
            label="Coupon Code"
            placeholder="SAVE100"
            required
            error={errors.title?.message}
            {...register('title')}
          />
          <Select
            label="Coupon Type"
            options={COUPON_TYPE_OPTIONS}
            required
            error={errors.type?.message}
            {...register('type')}
          />
          <Input
            label="Discount Amount"
            type="number"
            step="0.01"
            required
            error={errors.discount?.message}
            {...register('discount')}
          />
          <Input
            label="Minimum Cart Amount"
            type="number"
            step="0.01"
            required
            error={errors.minimumAmount?.message}
            {...register('minimumAmount')}
          />
          <Form.Check
            type="switch"
            id="coupon-is-active"
            label="Active"
            className="mb-3"
            {...register('isActive')}
          />
          <Button type="submit" isLoading={isSubmitting} className="sk-btn-primary w-100">
            Save Coupon
          </Button>
        </Form>
      </Modal>
    </div>
  );
}

export default AdminCouponsPage;
