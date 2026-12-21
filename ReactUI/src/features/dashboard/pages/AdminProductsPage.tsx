import { yupResolver } from '@hookform/resolvers/yup';
import { useEffect, useState } from 'react';
import { Form } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { Button, Input, Modal, Table, type TableColumn, Textarea } from '@/components';
import { formatCurrency } from '@/core/utils/formatUtils';
import { useNotifications } from '@/features/dashboard/hooks/useNotifications';
import { ProductImageUpload } from '@/features/products/components/ProductImageUpload';
import { useProducts } from '@/features/products/hooks/useProducts';
import { type ProductFormValues, productSchema } from '@/features/products/validation/productSchema';
import type { Product } from '@/shared/types/contracts';

const DEFAULT_FORM_VALUES: ProductFormValues = {
  name: '',
  categoryName: '',
  price: 0,
  description: '',
  imageUrl: '',
  imageFile: null,
  isActive: true,
};

export function AdminProductsPage() {
  const { allProducts, loadProducts, saveProduct, removeProduct } = useProducts();
  const { notify } = useNotifications();
  const [showModal, setShowModal] = useState<boolean>(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: yupResolver(productSchema),
    defaultValues: DEFAULT_FORM_VALUES,
  });

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  const closeModal = () => {
    setShowModal(false);
    setEditingProduct(null);
    setSelectedImageFile(null);
    reset(DEFAULT_FORM_VALUES);
    clearErrors();
  };

  const openCreateModal = () => {
    setEditingProduct(null);
    setSelectedImageFile(null);
    reset(DEFAULT_FORM_VALUES);
    clearErrors();
    setShowModal(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setSelectedImageFile(null);
    reset({
      name: product.name || '',
      categoryName: product.categoryName || '',
      price: product.price ?? 0,
      description: product.description || '',
      imageUrl: product.imageUrl || '',
      imageFile: null,
      isActive: product.isActive ?? true,
    });
    clearErrors();
    setShowModal(true);
  };

  const handleSelectImage = (file: File | null) => {
    setSelectedImageFile(file);
    setValue('imageFile', file, { shouldValidate: true });
    if (!file) {
      clearErrors('imageFile');
    }
  };

  const handleImageValidationError = (message: string | null) => {
    if (message) {
      setError('imageFile', { type: 'manual', message });
      return;
    }
    clearErrors('imageFile');
  };

  const onSubmit = async (values: ProductFormValues) => {
    try {
      await saveProduct({
        id: editingProduct?.id || undefined,
        name: values.name,
        categoryName: values.categoryName,
        price: values.price,
        description: values.description,
        isActive: values.isActive,
        imageUrl: editingProduct?.imageUrl ?? values.imageUrl,
        imageLocalPath: editingProduct?.imageLocalPath,
        imageFile: values.imageFile ?? null,
      });
      notify(editingProduct ? 'Product updated.' : 'Product created.', 'success');
      closeModal();
    } catch {
      // Global Axios error handler notifies user on API failure; keep modal open.
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await removeProduct(id);
      notify('Product deleted.', 'info');
    } catch {
      // Global Axios error handler notifies user on API failure.
    }
  };

  const columns: readonly TableColumn<Product>[] = [
    { key: 'id', header: 'ID' },
    { key: 'name', header: 'Name' },
    { key: 'categoryName', header: 'Category' },
    { key: 'price', header: 'Price', render: (r) => formatCurrency(r.price) },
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
        <h4 className="fw-bold mb-0">Manage Products</h4>
        <Button className="sk-btn-primary" onClick={openCreateModal}>
          + Add Product
        </Button>
      </div>

      <Table<Product> columns={columns} rows={allProducts} keyField="id" />

      <Modal
        show={showModal}
        onHide={closeModal}
        title={editingProduct ? 'Edit Product' : 'Create Product'}
      >
        <Form onSubmit={handleSubmit(onSubmit)} noValidate>
          <Input label="Name" required error={errors.name?.message} {...register('name')} />
          <Input
            label="Category"
            required
            error={errors.categoryName?.message}
            {...register('categoryName')}
          />
          <Input
            label="Price"
            type="number"
            step="0.01"
            required
            error={errors.price?.message}
            {...register('price')}
          />
          <Textarea
            label="Description"
            required
            error={errors.description?.message}
            {...register('description')}
          />
          <ProductImageUpload
            existingImageUrl={editingProduct?.imageUrl}
            selectedFile={selectedImageFile}
            error={errors.imageFile?.message}
            disabled={isSubmitting}
            onSelectFile={handleSelectImage}
            onValidationError={handleImageValidationError}
          />
          <Button type="submit" isLoading={isSubmitting} className="sk-btn-primary w-100">
            Save Product
          </Button>
        </Form>
      </Modal>
    </div>
  );
}

export default AdminProductsPage;
