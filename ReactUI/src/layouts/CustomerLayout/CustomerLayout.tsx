import { useCallback, useEffect, useState } from 'react';
import {
  Badge,
  Col,
  Container,
  Dropdown,
  Nav,
  Navbar,
  Row,
} from 'react-bootstrap';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { OffCanvas, SearchBar, ToastContainer } from '@/components';
import { ROUTE_PATHS } from '@/core/constants/appConstants';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useCart } from '@/features/cart/hooks/useCart';
import { useProducts } from '@/features/products/hooks/useProducts';
import { useWishlist } from '@/features/wishlist/hooks/useWishlist';

interface MegaMenuCategory {
  readonly name: string;
  readonly icon: string;
}

const MEGA_MENU_CATEGORIES: readonly MegaMenuCategory[] = [
  { name: 'Electronics', icon: 'bi-laptop' },
  { name: 'Fashion', icon: 'bi-bag-heart' },
  { name: 'Home & Kitchen', icon: 'bi-house' },
  { name: 'Appliances', icon: 'bi-tv' },
  { name: 'Beauty & Care', icon: 'bi-stars' },
  { name: 'Sports & Fitness', icon: 'bi-bicycle' },
];

export function CustomerLayout() {
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount, loadCart } = useCart();
  const { count: wishlistCount } = useWishlist();
  const { searchQuery, setSearch, setCategory } = useProducts();
  const [showMobileMenu, setShowMobileMenu] = useState<boolean>(false);

  useEffect(() => {
    if (isAuthenticated) {
      loadCart().catch(() => {});
    }
  }, [isAuthenticated, loadCart]);

  const handleSearchSubmit = useCallback(
    (query: string) => {
      setSearch(query);
      navigate(ROUTE_PATHS.PRODUCTS);
    },
    [navigate, setSearch],
  );

  const handleCategoryClick = useCallback(
    (categoryName: string) => {
      setCategory(categoryName);
      setShowMobileMenu(false);
      navigate(ROUTE_PATHS.PRODUCTS);
    },
    [navigate, setCategory],
  );

  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar expand="lg" variant="dark" className="sk-bg-primary sticky-top shadow-sm py-2">
        <Container>
          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="btn btn-link text-white d-lg-none p-1"
              aria-label="Open category navigation"
              onClick={() => setShowMobileMenu(true)}
            >
              <i className="bi bi-list fs-4" aria-hidden="true" />
            </button>
            <Navbar.Brand as={Link} to={ROUTE_PATHS.HOME} className="fw-bold fst-italic fs-4">
              ShopKart
              <span className="d-block text-warning fw-normal" style={{ fontSize: '0.65rem' }}>
                Explore Plus
              </span>
            </Navbar.Brand>
          </div>

          <div className="flex-grow-1 mx-lg-4 my-2 my-lg-0" style={{ maxWidth: '520px' }}>
            <SearchBar
              initialValue={searchQuery}
              onSearch={setSearch}
              onSubmitSearch={handleSearchSubmit}
            />
          </div>

          <Nav className="ms-auto flex-row align-items-center gap-3">
            {isAuthenticated ? (
              <Dropdown align="end">
                <Dropdown.Toggle variant="light" size="sm" className="fw-semibold text-primary">
                  <i className="bi bi-person-circle me-1" aria-hidden="true" />
                  {user?.name || 'Account'}
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Item as={Link} to={ROUTE_PATHS.PROFILE}>My Profile</Dropdown.Item>
                  <Dropdown.Item as={Link} to={ROUTE_PATHS.ORDERS}>Orders</Dropdown.Item>
                  <Dropdown.Item as={Link} to={ROUTE_PATHS.WISHLIST}>Wishlist</Dropdown.Item>
                  {isAdmin && (
                    <Dropdown.Item as={Link} to={ROUTE_PATHS.ADMIN_DASHBOARD}>
                      Admin Dashboard
                    </Dropdown.Item>
                  )}
                  <Dropdown.Divider />
                  <Dropdown.Item onClick={logout}>Logout</Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            ) : (
              <Link to={ROUTE_PATHS.LOGIN} className="btn btn-light btn-sm fw-semibold text-primary px-3">
                Login
              </Link>
            )}

            <Link to={ROUTE_PATHS.WISHLIST} className="text-white text-decoration-none position-relative">
              <i className="bi bi-heart fs-5" aria-hidden="true" />
              {wishlistCount > 0 && (
                <Badge bg="warning" text="dark" pill className="position-absolute top-0 start-100 translate-middle">
                  {wishlistCount}
                </Badge>
              )}
            </Link>

            <Link to={ROUTE_PATHS.CART} className="text-white text-decoration-none d-flex align-items-center gap-1 position-relative">
              <i className="bi bi-cart3 fs-5" aria-hidden="true" />
              <span className="d-none d-md-inline fw-semibold">Cart</span>
              {itemCount > 0 && (
                <Badge bg="warning" text="dark" pill>
                  {itemCount}
                </Badge>
              )}
            </Link>
          </Nav>
        </Container>
      </Navbar>

      <div className="bg-white border-bottom d-none d-lg-block">
        <Container>
          <Nav className="justify-content-between py-2 small fw-semibold">
            <Nav.Link className="text-dark" onClick={() => handleCategoryClick('All')}>
              All Products
            </Nav.Link>
            {MEGA_MENU_CATEGORIES.map((cat) => (
              <Nav.Link
                key={cat.name}
                className="text-dark d-flex align-items-center gap-1"
                onClick={() => handleCategoryClick(cat.name)}
              >
                <i className={`bi ${cat.icon} text-primary`} aria-hidden="true" />
                {cat.name}
              </Nav.Link>
            ))}
          </Nav>
        </Container>
      </div>

      <OffCanvas
        show={showMobileMenu}
        onHide={() => setShowMobileMenu(false)}
        title="Browse Categories"
      >
        <Nav className="flex-column gap-2">
          <Nav.Link onClick={() => handleCategoryClick('All')}>All Products</Nav.Link>
          {MEGA_MENU_CATEGORIES.map((cat) => (
            <Nav.Link key={cat.name} onClick={() => handleCategoryClick(cat.name)}>
              <i className={`bi ${cat.icon} me-2 text-primary`} aria-hidden="true" />
              {cat.name}
            </Nav.Link>
          ))}
        </Nav>
      </OffCanvas>

      <main className="flex-grow-1">
        <Outlet />
      </main>

      <footer className="sk-footer py-5 mt-5">
        <Container>
          <Row className="g-4 small">
            <Col md={3}>
              <h6 className="text-uppercase text-secondary mb-3">About</h6>
              <ul className="list-unstyled d-grid gap-1">
                <li><Link to={ROUTE_PATHS.HOME}>About Us</Link></li>
                <li><Link to={ROUTE_PATHS.PRODUCTS}>Shop Catalog</Link></li>
                <li><Link to={ROUTE_PATHS.ORDERS}>Track Orders</Link></li>
              </ul>
            </Col>
            <Col md={3}>
              <h6 className="text-uppercase text-secondary mb-3">Help</h6>
              <ul className="list-unstyled d-grid gap-1">
                <li><Link to={ROUTE_PATHS.CART}>Payments &amp; Cart</Link></li>
                <li><Link to={ROUTE_PATHS.WISHLIST}>Saved Items</Link></li>
                <li><Link to={ROUTE_PATHS.PROFILE}>Account Settings</Link></li>
              </ul>
            </Col>
            <Col md={3}>
              <h6 className="text-uppercase text-secondary mb-3">Policy</h6>
              <ul className="list-unstyled d-grid gap-1">
                <li>Return Policy</li>
                <li>Terms of Use</li>
                <li>Security &amp; Privacy</li>
              </ul>
            </Col>
            <Col md={3}>
              <h6 className="text-uppercase text-secondary mb-3">ShopKart Microservices</h6>
              <p className="text-secondary mb-0">
                Powered by ASP.NET Core 8 Microservices &amp; React TypeScript UI.
              </p>
            </Col>
          </Row>
        </Container>
      </footer>

      <ToastContainer />
    </div>
  );
}
