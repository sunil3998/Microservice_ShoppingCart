import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { categoryService } from '@/core/api/categoryService';
import { extractErrorMessage } from '@/core/utils/errorUtils';
import type { Category } from '@/shared/types/contracts';

export interface CategoryState {
  items: Category[];
  isLoading: boolean;
  error: string | null;
}

export const fetchCategories = createAsyncThunk<Category[], void, { rejectValue: string }>(
  'categories/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return await categoryService.getAll();
    } catch (error: unknown) {
      return rejectWithValue(extractErrorMessage(error, 'Failed to load categories.'));
    }
  },
);

const initialState: CategoryState = {
  items: [],
  isLoading: false,
  error: null,
};

const categorySlice = createSlice({
  name: 'categories',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Failed to load categories.';
      });
  },
});

export const selectCategories = (state: { categories: CategoryState }): Category[] =>
  state.categories.items;
export default categorySlice.reducer;
