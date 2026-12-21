import { Card, Col, Container, Row } from 'react-bootstrap';
import { Link, Outlet } from 'react-router-dom';
import { ToastContainer } from '@/components';
import { ROUTE_PATHS } from '@/core/constants/appConstants';

export function AuthLayout() {
  return (
    <div className="min-vh-100 d-flex align-items-center py-5 bg-light">
      <Container>
        <Row className="justify-content-center">
          <Col md={10} lg={8}>
            <Card className="border-0 shadow overflow-hidden">
              <Row className="g-0">
                <Col
                  md={5}
                  className="sk-bg-primary text-white p-4 d-flex flex-column justify-content-between"
                >
                  <div>
                    <Link to={ROUTE_PATHS.HOME} className="text-white text-decoration-none">
                      <h3 className="fw-bold fst-italic mb-3">ShopKart</h3>
                    </Link>
                    <p className="opacity-75">
                      Get access to your Orders, Wishlist, Coupons, and Personalized Deals.
                    </p>
                  </div>
                  <div className="small opacity-75">
                    Secured by ASP.NET Core Identity &amp; JWT
                  </div>
                </Col>
                <Col md={7} className="p-4 p-md-5 bg-white">
                  <Outlet />
                </Col>
              </Row>
            </Card>
          </Col>
        </Row>
      </Container>
      <ToastContainer />
    </div>
  );
}
