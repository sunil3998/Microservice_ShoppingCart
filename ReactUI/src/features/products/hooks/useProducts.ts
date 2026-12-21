import { useCallback } from 'react';
import type { ProductRequest } from '@/shared/types/contracts';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  createProduct,
  deleteProduct,
  fetchProductById,
  fetchProducts,
  type ProductSortOption,
  selectAllProducts,
  selectFilteredProducts,
  selectProductsState,
  setSearchQuery,
  setSelectedCategory,
  setSortBy,
  updateProduct,
} from '../store/productSlice';

export function useProducts() {
  const dispatch = useAppDispatch();
  const state = useAppSelector(selectProductsState);
  const allProducts = useAppSelector(selectAllProducts);
  const filteredProducts = useAppSelector(selectFilteredProducts);

  const loadProducts = useCallback(() => dispatch(fetchProducts()), [dispatch]);
  const loadProductById = useCallback(
    (id: number | string) => dispatch(fetchProductById(id)),
    [dispatch],
  );
  const setSearch = useCallback((q: string) => dispatch(setSearchQuery(q)), [dispatch]);
  const setCategory = useCallback((c: string) => dispatch(setSelectedCategory(c)), [dispatch]);
  const setSort = useCallback(
    (s: ProductSortOption) => dispatch(setSortBy(s)),
    [dispatch],
  );
  const saveProduct = useCallback(
    (product: ProductRequest) =>
      product.id
        ? dispatch(updateProduct(product)).unwrap()
        : dispatch(createProduct(product)).unwrap(),
    [dispatch],
  );
  const removeProduct = useCallback(
    (id: number) => dispatch(deleteProduct(id)).unwrap(),
    [dispatch],
  );

  return {
    ...state,
    allProducts,
    filteredProducts,
    loadProducts,
    loadProductById,
    setSearch,
    setCategory,
    setSort,
    saveProduct,
    removeProduct,
  };
}
