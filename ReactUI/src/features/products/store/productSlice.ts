import { createAsyncThunk, createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { productService } from '@/core/api/productService';
import { extractErrorMessage } from '@/core/utils/errorUtils';
import type { Product, ProductRequest } from '@/shared/types/contracts';

export type ProductSortOption = 'featured' | 'price-asc' | 'price-desc';

export interface ProductState {
  items: Product[];
  selectedProduct: Product | null;
  searchQuery: string;
  selectedCategory: string;
  sortBy: ProductSortOption;
  isLoading: boolean;
  error: string | null;
}

export const fetchProducts = createAsyncThunk<Product[], void, { rejectValue: string }>(
  'products/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return await productService.getAll();
    } catch (error: unknown) {
      return rejectWithValue(extractErrorMessage(error, 'Failed to load products.'));
    }
  },
);

export const fetchProductById = createAsyncThunk<Product, number | string, { rejectValue: string }>(
  'products/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      return await productService.getById(id);
    } catch (error: unknown) {
      return rejectWithValue(extractErrorMessage(error, 'Failed to load product details.'));
    }
  },
);

export const createProduct = createAsyncThunk<Product | null, ProductRequest, { rejectValue: string }>(
  'products/create',
  async (product, { rejectWithValue }) => {
    try {
      return await productService.create(product);
    } catch (error: unknown) {
      return rejectWithValue(extractErrorMessage(error, 'Failed to create product.'));
    }
  },
);

export const updateProduct = createAsyncThunk<Product | null, ProductRequest, { rejectValue: string }>(
  'products/update',
  async (product, { rejectWithValue }) => {
    try {
      return await productService.update(product);
    } catch (error: unknown) {
      return rejectWithValue(extractErrorMessage(error, 'Failed to update product.'));
    }
  },
);

export const deleteProduct = createAsyncThunk<number, number, { rejectValue: string }>(
  'products/delete',
  async (id, { rejectWithValue }) => {
    try {
      await productService.remove(id);
      return id;
    } catch (error: unknown) {
      return rejectWithValue(extractErrorMessage(error, 'Failed to delete product.'));
    }
  },
);

const initialState: ProductState = {
  items: [],
  selectedProduct: null,
  searchQuery: '',
  selectedCategory: 'All',
  sortBy: 'featured',
  isLoading: false,
  error: null,
};

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
    },
    setSelectedCategory(state, action: PayloadAction<string>) {
      state.selectedCategory = action.payload;
    },
    setSortBy(state, action: PayloadAction<ProductSortOption>) {
      state.sortBy = action.payload;
    },
    clearSelectedProduct(state) {
      state.selectedProduct = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Failed to load products.';
      })
      .addCase(fetchProductById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.selectedProduct = action.payload;
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Failed to load product details.';
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        if (action.payload) state.items.unshift(action.payload);
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        if (!action.payload) return;
        const idx = state.items.findIndex((p) => p.id === action.payload?.id);
        if (idx >= 0) state.items[idx] = action.payload;
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.items = state.items.filter((p) => p.id !== action.payload);
      });
  },
});

export const {
  setSearchQuery,
  setSelectedCategory,
  setSortBy,
  clearSelectedProduct,
} = productSlice.actions;

export const selectProductsState = (state: { products: ProductState }): ProductState =>
  state.products;
export const selectAllProducts = (state: { products: ProductState }): Product[] =>
  state.products.items;

export const selectFilteredProducts = createSelector(
  [
    selectAllProducts,
    (state: { products: ProductState }) => state.products.searchQuery,
    (state: { products: ProductState }) => state.products.selectedCategory,
    (state: { products: ProductState }) => state.products.sortBy,
  ],
  (items, query, category, sortBy): Product[] => {
    const normalizedQuery = query.trim().toLowerCase();
    const filtered = items.filter((product) => {
      const matchesCategory =
        category === 'All' ||
        String(product.categoryName || '').toLowerCase() === category.toLowerCase();
      const matchesQuery =
        !normalizedQuery ||
        String(product.name || '').toLowerCase().includes(normalizedQuery) ||
        String(product.description || '').toLowerCase().includes(normalizedQuery) ||
        String(product.categoryName || '').toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });

    if (sortBy === 'price-asc') {
      return [...filtered].sort((a, b) => Number(a.price) - Number(b.price));
    }
    if (sortBy === 'price-desc') {
      return [...filtered].sort((a, b) => Number(b.price) - Number(a.price));
    }
    return filtered;
  },
);

export default productSlice.reducer;
