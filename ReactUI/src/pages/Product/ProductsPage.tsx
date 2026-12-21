import { useCallback, useEffect, type ChangeEvent } from 'react';
import { Alert, Col, Container, Form, Row } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import {
  Breadcrumb,
  EmptyState,
  Loader,
  Pagination,
  ProductCard,
} from '@/components';
import { ROUTE_PATHS } from '@/core/constants/appConstants';
import { usePagination } from '@/core/hooks/usePagination';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useCart } from '@/features/cart/hooks/useCart';
import { fetchCategories, selectCategories } from '@/features/categories/store/categorySlice';
import { useProducts } from '@/features/products/hooks/useProducts';
import type { ProductSortOption } from '@/features/products/store/productSlice';
import { useWishlist } from '@/features/wishlist/hooks/useWishlist';
import type { Product } from '@/shared/types/contracts';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

export function ProductsPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const {
    filteredProducts,
    selectedCategory,
    sortBy,
    isLoading,
    error,
    loadProducts,
    setCategory,
    setSort,
    setSearch,
  } = useProducts();
  const categories = useAppSelector(selectCategories);
  const { addOrUpdateItem } = useCart();
  const { isInWishlist, toggleItem } = useWishlist();

  const {
    currentPage,
    totalPages,
    paginatedItems,
    goToPage,
    resetPage,
  } = usePagination<Product>(filteredProducts, 12);

  useEffect(() => {
    void dispatch(fetchCategories());
    void loadProducts();
  }, [dispatch, loadProducts]);

  const handleCategoryChange = useCallback(
    (e: ChangeEvent<HTMLSelectElement>) => {
      setCategory(e.target.value);
      resetPage();
    },
    [resetPage, setCategory],
  );

  const handleSortChange = useCallback(
    (e: ChangeEvent<HTMLSelectElement>) => {
      setSort(e.target.value as ProductSortOption);
    },
    [setSort],
  );

  const handleClearFilters = useCallback(() => {
    setCategory('All');
    setSearch('');
    setSort('featured');
    resetPage();
  }, [resetPage, setCategory, setSearch, setSort]);

  return (
    <Container className="py-4">
      <Breadcrumb items={[{ label: 'Home', to: ROUTE_PATHS.HOME }, { label: 'Products' }]} />

      <Row className="align-items-center bg-white rounded shadow-sm p-3 mb-4 g-3">
        <Col md={4}>
          <h4 className="mb-0 fw-bold">All Products ({filteredProducts.length})</h4>
        </Col>
        <Col md={4}>
          <Form.Select
            aria-label="Filter by category"
            value={selectedCategory}
            onChange={handleCategoryChange}
          >
            <option value="All">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </Form.Select>
        </Col>
        <Col md={4}>
          <Form.Select
            aria-label="Sort products"
            value={sortBy}
            onChange={handleSortChange}
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </Form.Select>
        </Col>
      </Row>

      {error && <Alert variant="danger">{error}</Alert>}

      {isLoading ? (
        <Loader message="Fetching products..." fullPage />
      ) : paginatedItems.length === 0 ? (
        <EmptyState
          icon="bi-search"
          title="No matching products"
          description="Try clearing your filters or searching for another item."
          actionLabel={isAuthenticated ? 'Reset Filters' : 'Sign In'}
          onAction={isAuthenticated ? handleClearFilters : () => navigate(ROUTE_PATHS.LOGIN)}
        />
      ) : (
        <>
          <Row className="g-3">
            {paginatedItems.map((product) => (
              <Col key={product.id} xs={12} sm={6} md={4} lg={3}>
                <ProductCard
                  product={product}
                  isWishlisted={isInWishlist(product.id)}
                  onAddToCart={(item) => void addOrUpdateItem(item.id, 1)}
                  onToggleWishlist={toggleItem}
                />
              </Col>
            ))}
          </Row>
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={goToPage}
          />
        </>
      )}
    </Container>
  );
}

export default ProductsPage;
