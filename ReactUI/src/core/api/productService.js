import { API_ENDPOINTS } from '../constants/appConstants';
import { apiClient, unwrapResponse } from './apiClient';

function toProductFormData(product) {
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
  } else if (product.imageUrl) {
    formData.append('ImageUrl', product.imageUrl);
  }
  return formData;
}

export const productService = {
  async getAll() {
    const response = await apiClient.get(API_ENDPOINTS.PRODUCTS.GET_ALL);
    const result = unwrapResponse(response, 'Failed to fetch products.');
    return Array.isArray(result) ? result : [];
  },

  async getById(id) {
    if (!id || Number(id) <= 0) {
      throw new Error('A valid product ID is required.');
    }
    const response = await apiClient.get(API_ENDPOINTS.PRODUCTS.GET_BY_ID(id));
    return unwrapResponse(response, 'Product not found.');
  },

  async create(product) {
    const payload = toProductFormData(product);
    const response = await apiClient.post(API_ENDPOINTS.PRODUCTS.CREATE, payload, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return unwrapResponse(response, 'Failed to create product.');
  },

  async update(product) {
    const payload = toProductFormData(product);
    const response = await apiClient.put(API_ENDPOINTS.PRODUCTS.UPDATE, payload, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return unwrapResponse(response, 'Failed to update product.');
  },

  async remove(id) {
    if (!id || Number(id) <= 0) {
      throw new Error('A valid product ID is required.');
    }
    const response = await apiClient.delete(API_ENDPOINTS.PRODUCTS.DELETE(id));
    return unwrapResponse(response, 'Failed to delete product.');
  },
};
