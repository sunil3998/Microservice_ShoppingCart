import { useCallback, useEffect, useMemo } from 'react';
import { Card, Col, Container, Row } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { CategoryCard } from '@/components';
import { ROUTE_PATHS } from '@/core/constants/appConstants';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useCart } from '@/features/cart/hooks/useCart';
import { fetchCategories, selectCategories } from '@/features/categories/store/categorySlice';
import { useProducts } from '@/features/products/hooks/useProducts';
import { useWishlist } from '@/features/wishlist/hooks/useWishlist';
import type { Category, Product } from '@/shared/types/contracts';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { BrandShowcase } from './components/BrandShowcase';
import { HeroCarousel } from './components/HeroCarousel';
import { ProductShelf } from './components/ProductShelf';

export function HomePage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { allProducts, isLoading, error, loadProducts, setCategory } = useProducts();
  const categories = useAppSelector(selectCategories);
  const { addOrUpdateItem } = useCart();
  const { isInWishlist, toggleItem } = useWishlist();

  useEffect(() => {
    void dispatch(fetchCategories());
    void loadProducts();
  }, [dispatch, loadProducts]);

  const handleCategorySelect = useCallback(
    (category: Category) => {
      setCategory(category.name);
      navigate(ROUTE_PATHS.PRODUCTS);
    },
    [navigate, setCategory],
  );

  const handleAddToCart = useCallback(
    (product: Product) => {
      void addOrUpdateItem(product.id, 1);
    },
    [addOrUpdateItem],
  );

  const dealsOfDay = useMemo(() => allProducts.slice(0, 4), [allProducts]);
  const topSelling = useMemo(() => allProducts.slice(0, 8).reverse().slice(0, 4), [allProducts]);
  const newArrivals = useMemo(() => [...allProducts].slice(-4), [allProducts]);

  return (
    <Container className="py-3">
      <Row className="g-2 mb-3">
        {categories.slice(0, 6).map((cat) => (
          <Col key={cat.id} xs={6} sm={4} md={2}>
            <CategoryCard category={cat} onSelect={handleCategorySelect} />
          </Col>
        ))}
      </Row>

      <HeroCarousel />

      <ProductShelf
        title="Deals of the Day"
        subtitle="Fresh discounts updated daily"
        products={dealsOfDay}
        isLoading={isLoading}
        error={error}
        isAuthenticated={isAuthenticated}
        isInWishlist={isInWishlist}
        onAddToCart={handleAddToCart}
        onToggleWishlist={toggleItem}
      />

      <ProductShelf
        title="Top Selling Products"
        subtitle="Customer favorites across categories"
        products={topSelling}
        isLoading={isLoading}
        error={error}
        isAuthenticated={isAuthenticated}
        isInWishlist={isInWishlist}
        onAddToCart={handleAddToCart}
        onToggleWishlist={toggleItem}
      />

      <Card className="border-0 shadow-sm mb-4">
        <Card.Header className="bg-white py-3">
          <h5 className="mb-0 fw-bold">Featured Categories</h5>
        </Card.Header>
        <Card.Body>
          <Row className="g-3">
            {categories.map((cat) => (
              <Col key={cat.id} xs={6} md={4} lg={2}>
                <CategoryCard category={cat} onSelect={handleCategorySelect} />
              </Col>
            ))}
          </Row>
        </Card.Body>
      </Card>

      <ProductShelf
        title="New Arrivals"
        subtitle="Latest additions to the catalog"
        products={newArrivals}
        isLoading={isLoading}
        error={error}
        isAuthenticated={isAuthenticated}
        isInWishlist={isInWishlist}
        onAddToCart={handleAddToCart}
        onToggleWishlist={toggleItem}
      />

      <BrandShowcase />
    </Container>
  );
}

export default HomePage;
