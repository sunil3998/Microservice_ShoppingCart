import type { Product, ProductRequest, ProductResponse } from '@/shared/types/contracts';
import { API_ENDPOINTS } from '../constants/appConstants';
import { apiClient, unwrapResponse } from './apiClient';

function toProductFormData(product: ProductRequest | FormData): FormData {
  if (product instanceof FormData) return product;
  const formData = new FormData();
  if (product.id) formData.append('Id', String(product.id));
  formData.append('Name', product.name ?? '');
  formData.append('Price', String(product.price ?? 0));
  formData.append('Description', product.description ?? '');
  formData.append('CategoryName', product.categoryName ?? '');
  formData.append('IsActive', String(product.isActive ?? true));
  if (product.imageFile) {
    formData.append('Image', product.imageFile);
  } else {
    if (product.imageUrl) {
      formData.append('ImageUrl', product.imageUrl);
    }
    if (product.imageLocalPath) {
      formData.append('ImageLocalPath', product.imageLocalPath);
    }
  }
  return formData;
}

export const productService = {
  async getAll(): Promise<Product[]> {
    const response = await apiClient.get<unknown>(API_ENDPOINTS.PRODUCTS.GET_ALL);
    const result = unwrapResponse<Product[]>(response, 'Failed to fetch products.');
    return Array.isArray(result) ? result : [];
  },

  async getById(id: number | string): Promise<ProductResponse> {
    const numericId = Number(id);
    if (!Number.isFinite(numericId) || numericId <= 0) {
      throw new Error('A valid product ID is required.');
    }
    const response = await apiClient.get<unknown>(API_ENDPOINTS.PRODUCTS.GET_BY_ID(numericId));
    const product = unwrapResponse<ProductResponse>(response, 'Product not found.');
    if (!product) {
      throw new Error('Product not found.');
    }
    return product;
  },

  async create(product: ProductRequest | FormData): Promise<ProductResponse | null> {
    const payload = toProductFormData(product);
    const response = await apiClient.post<unknown>(API_ENDPOINTS.PRODUCTS.CREATE, payload, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return unwrapResponse<ProductResponse>(response, 'Failed to create product.');
  },

  async update(product: ProductRequest | FormData): Promise<ProductResponse | null> {
    const payload = toProductFormData(product);
    const response = await apiClient.put<unknown>(API_ENDPOINTS.PRODUCTS.UPDATE, payload, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return unwrapResponse<ProductResponse>(response, 'Failed to update product.');
  },

  async remove(id: number | string): Promise<ProductResponse | null> {
    const numericId = Number(id);
    if (!Number.isFinite(numericId) || numericId <= 0) {
      throw new Error('A valid product ID is required.');
    }
    const response = await apiClient.delete<unknown>(API_ENDPOINTS.PRODUCTS.DELETE(numericId));
    return unwrapResponse<ProductResponse>(response, 'Failed to delete product.');
  },
};
