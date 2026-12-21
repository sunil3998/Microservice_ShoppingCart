import { Col, Container, Nav, Navbar, Row } from 'react-bootstrap';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { ToastContainer } from '@/components';
import { ROUTE_PATHS } from '@/core/constants/appConstants';
import { useAuth } from '@/features/auth/hooks/useAuth';

export function AdminLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="min-vh-100 d-flex flex-column bg-light">
      <Navbar bg="dark" variant="dark" className="px-3 shadow-sm">
        <Navbar.Brand as={Link} to={ROUTE_PATHS.ADMIN_DASHBOARD} className="fw-bold">
          ShopKart Admin
        </Navbar.Brand>
        <Nav className="ms-auto align-items-center gap-3">
          <Link to={ROUTE_PATHS.HOME} className="btn btn-outline-light btn-sm">
            View Storefront
          </Link>
          <span className="text-light small d-none d-md-inline">{user?.name}</span>
          <button type="button" className="btn btn-warning btn-sm" onClick={logout}>
            Logout
          </button>
        </Nav>
      </Navbar>

      <Container fluid className="flex-grow-1">
        <Row className="h-100">
          <Col md={3} lg={2} className="bg-white border-end py-4">
            <Nav className="flex-column gap-1">
              <Nav.Link as={NavLink} to={ROUTE_PATHS.ADMIN_DASHBOARD} end>
                <i className="bi bi-speedometer2 me-2" aria-hidden="true" />
                Dashboard
              </Nav.Link>
              <Nav.Link as={NavLink} to={ROUTE_PATHS.ADMIN_PRODUCTS}>
                <i className="bi bi-box-seam me-2" aria-hidden="true" />
                Manage Products
              </Nav.Link>
              <Nav.Link as={NavLink} to={ROUTE_PATHS.ADMIN_COUPONS}>
                <i className="bi bi-ticket-perforated me-2" aria-hidden="true" />
                Manage Coupons
              </Nav.Link>
              <Nav.Link as={NavLink} to={ROUTE_PATHS.ADMIN_ORDERS}>
                <i className="bi bi-receipt me-2" aria-hidden="true" />
                Manage Orders
              </Nav.Link>
            </Nav>
          </Col>
          <Col md={9} lg={10} className="p-4">
            <Outlet />
          </Col>
        </Row>
      </Container>

      <ToastContainer />
    </div>
  );
}
