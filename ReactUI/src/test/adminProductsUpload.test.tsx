import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { productService } from '@/core/api/productService';
import { AdminProductsPage } from '@/features/dashboard/pages/AdminProductsPage';
import { MAX_PRODUCT_IMAGE_SIZE_BYTES } from '@/features/products/validation/productSchema';
import type { Product } from '@/shared/types/contracts';
import { createAppStore } from '@/store/store';

const EXISTING_PRODUCT: Product = {
  id: 1,
  name: 'Wireless Keyboard',
  categoryName: 'Electronics',
  price: 1499,
  description: 'Compact wireless mechanical keyboard',
  imageUrl: 'http://localhost:7003/ProductImages/existing.jpg',
  imageLocalPath: 'wwwroot\\ProductImages\\existing.jpg',
  isActive: true,
};

function renderAdminProductsPage() {
  const store = createAppStore();
  return {
    store,
    ...render(
      <Provider store={store}>
        <MemoryRouter>
          <AdminProductsPage />
        </MemoryRouter>
      </Provider>,
    ),
  };
}

describe('AdminProductsPage Upload Product Image flow', () => {
  beforeEach(() => {
    vi.spyOn(productService, 'getAll').mockResolvedValue([EXISTING_PRODUCT]);
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:http://localhost/mock-preview');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('replaces Image URL input with Upload Product Image section and shows saved image on Edit', async () => {
    const user = userEvent.setup();
    renderAdminProductsPage();

    await user.click(await screen.findByRole('button', { name: 'Edit' }));

    expect(screen.queryByLabelText(/Image URL/i)).not.toBeInTheDocument();
    expect(screen.getByText(/Upload Product Image/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Browse Image/i })).toBeInTheDocument();

    const previewImg = screen.getByAltText(/Current product image/i);
    expect(previewImg).toHaveAttribute('src', EXISTING_PRODUCT.imageUrl);
  });

  it('shows instant preview when a valid image is selected and restores existing preview on remove', async () => {
    const user = userEvent.setup();
    renderAdminProductsPage();

    await user.click(await screen.findByRole('button', { name: 'Edit' }));

    const fileInput = screen.getByLabelText(/Upload Product Image/i) as HTMLInputElement;
    const validFile = new File(['image-bytes'], 'updated-photo.webp', { type: 'image/webp' });
    await user.upload(fileInput, validFile);

    const selectedPreview = screen.getByAltText(/Selected product image preview/i);
    expect(selectedPreview).toHaveAttribute('src', 'blob:http://localhost/mock-preview');
    expect(screen.getByText('updated-photo.webp')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Remove Image/i }));

    const restoredPreview = screen.getByAltText(/Current product image/i);
    expect(restoredPreview).toHaveAttribute('src', EXISTING_PRODUCT.imageUrl);
    expect(screen.queryByRole('button', { name: /Remove Image/i })).not.toBeInTheDocument();
  });

  it('rejects unsupported file types and files larger than 5 MB without clearing saved preview', async () => {
    const user = userEvent.setup();
    renderAdminProductsPage();

    await user.click(await screen.findByRole('button', { name: 'Edit' }));

    const fileInput = screen.getByLabelText(/Upload Product Image/i);
    const invalidTypeFile = new File(['gif-bytes'], 'animated.gif', { type: 'image/gif' });
    fireEvent.change(fileInput, { target: { files: [invalidTypeFile] } });

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Only JPG, JPEG, PNG, and WebP images are allowed.',
    );
    expect(screen.getByAltText(/Current product image/i)).toHaveAttribute(
      'src',
      EXISTING_PRODUCT.imageUrl,
    );

    const oversizedFile = new File(['x'], 'huge.png', { type: 'image/png' });
    Object.defineProperty(oversizedFile, 'size', {
      value: MAX_PRODUCT_IMAGE_SIZE_BYTES + 1,
    });
    fireEvent.change(fileInput, { target: { files: [oversizedFile] } });

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Image size must not exceed 5 MB.',
    );
    expect(screen.getByAltText(/Current product image/i)).toHaveAttribute(
      'src',
      EXISTING_PRODUCT.imageUrl,
    );
  });

  it('uploads selected image and updates product imageUrl on Save Product', async () => {
    const user = userEvent.setup();
    const updatedProduct: Product = {
      ...EXISTING_PRODUCT,
      imageUrl: 'http://localhost:7003/ProductImages/uploaded-new.png',
    };
    const updateSpy = vi.spyOn(productService, 'update').mockResolvedValue(updatedProduct);

    const { store } = renderAdminProductsPage();
    await user.click(await screen.findByRole('button', { name: 'Edit' }));

    const fileInput = screen.getByLabelText(/Upload Product Image/i);
    const newImage = new File(['png-bytes'], 'product.png', { type: 'image/png' });
    await user.upload(fileInput, newImage);

    await user.click(screen.getByRole('button', { name: /Save Product/i }));

    await waitFor(() => expect(updateSpy).toHaveBeenCalledTimes(1));
    expect(updateSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        id: EXISTING_PRODUCT.id,
        imageFile: newImage,
      }),
    );
    expect(store.getState().products.items[0].imageUrl).toBe(updatedProduct.imageUrl);
  });

  it('keeps existing image unchanged when Save Product is clicked without a new image', async () => {
    const user = userEvent.setup();
    const updatedProduct: Product = {
      ...EXISTING_PRODUCT,
      name: 'Wireless Keyboard Pro',
    };
    const updateSpy = vi.spyOn(productService, 'update').mockResolvedValue(updatedProduct);

    renderAdminProductsPage();
    await user.click(await screen.findByRole('button', { name: 'Edit' }));

    const nameInput = screen.getByLabelText(/Name/i);
    await user.clear(nameInput);
    await user.type(nameInput, 'Wireless Keyboard Pro');
    await user.click(screen.getByRole('button', { name: /Save Product/i }));

    await waitFor(() => expect(updateSpy).toHaveBeenCalledTimes(1));
    expect(updateSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        id: EXISTING_PRODUCT.id,
        name: 'Wireless Keyboard Pro',
        imageUrl: EXISTING_PRODUCT.imageUrl,
        imageLocalPath: EXISTING_PRODUCT.imageLocalPath,
        imageFile: null,
      }),
    );
  });

  it('preserves existing required-field validations on Save Product', async () => {
    const user = userEvent.setup();
    renderAdminProductsPage();

    await user.click(await screen.findByRole('button', { name: /\+ Add Product/i }));
    await user.click(screen.getByRole('button', { name: /Save Product/i }));

    expect(await screen.findByText(/Product name is required\./i)).toBeInTheDocument();
    expect(await screen.findByText(/Category is required\./i)).toBeInTheDocument();
    expect(await screen.findByText(/Price must be greater than zero\./i)).toBeInTheDocument();
    expect(await screen.findByText(/Description is required\./i)).toBeInTheDocument();
  });
});
