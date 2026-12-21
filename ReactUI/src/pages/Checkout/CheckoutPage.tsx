import { yupResolver } from '@hookform/resolvers/yup';
import { useState } from 'react';
import { Alert, Card, Col, Container, Form, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { Breadcrumb, Button, CartSummary, Input } from '@/components';
import { ROUTE_PATHS } from '@/core/constants/appConstants';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useCart } from '@/features/cart/hooks/useCart';
import { type CheckoutFormValues, checkoutSchema } from '@/features/checkout/validation/checkoutSchema';
import { useNotifications } from '@/features/dashboard/hooks/useNotifications';
import { useOrders } from '@/features/orders/hooks/useOrders';
import { selectSavedAddresses } from '@/features/profile/store/profileSlice';
import type { Cart, SavedAddress } from '@/shared/types/contracts';
import { useAppSelector } from '@/store/hooks';

export function CheckoutPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cart, cartHeader, cartDetails, itemCount, loadCart } = useCart();
  const { placeOrder, isLoading } = useOrders();
  const { notify } = useNotifications();
  const savedAddresses = useAppSelector(selectSavedAddresses);
  const [submitError, setSubmitError] = useState<string>('');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: yupResolver(checkoutSchema),
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      phone: '',
      addressLine: savedAddresses[0]?.addressLine || '',
      city: savedAddresses[0]?.city || '',
      postalCode: savedAddresses[0]?.postalCode || '',
    },
  });

  const handleSelectSavedAddress = (addr: SavedAddress) => {
    setValue('addressLine', addr.addressLine, { shouldValidate: true });
    setValue('city', addr.city, { shouldValidate: true });
    setValue('postalCode', addr.postalCode, { shouldValidate: true });
  };

  const onSubmit = async (values: CheckoutFormValues) => {
    setSubmitError('');
    try {
      const payload: Cart = {
        ...cart,
        cartHeader: {
          ...cartHeader,
          userId: user?.id,
          name: values.name,
          email: values.email,
          phone: values.phone,
        },
        cartDetails,
      };
      const order = await placeOrder(payload);
      await loadCart().catch(() => {});
      notify(`Order #${order?.orderHeaderId || ''} placed successfully!`, 'success');
      navigate(ROUTE_PATHS.ORDERS, { replace: true });
    } catch (err: unknown) {
      setSubmitError(String(err));
    }
  };

  return (
    <Container className="py-4">
      <Breadcrumb
        items={[
          { label: 'Home', to: ROUTE_PATHS.HOME },
          { label: 'Cart', to: ROUTE_PATHS.CART },
          { label: 'Checkout' },
        ]}
      />

      <Row className="g-4">
        <Col lg={8}>
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-white py-3 fw-bold">
              Delivery &amp; Contact Information
            </Card.Header>
            <Card.Body>
              {savedAddresses.length > 0 && (
                <div className="mb-3">
                  <div className="small text-muted mb-2">Use a saved address:</div>
                  <div className="d-flex flex-wrap gap-2">
                    {savedAddresses.map((addr) => (
                      <Button
                        key={addr.id}
                        size="sm"
                        variant="outline-primary"
                        onClick={() => handleSelectSavedAddress(addr)}
                      >
                        {addr.label}: {addr.city}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
              {submitError && <Alert variant="danger">{submitError}</Alert>}
              <Form onSubmit={handleSubmit(onSubmit)} noValidate>
                <Row>
                  <Col md={6}>
                    <Input
                      label="Full Name"
                      required
                      error={errors.name?.message}
                      {...register('name')}
                    />
                  </Col>
                  <Col md={6}>
                    <Input
                      label="Email"
                      type="email"
                      required
                      error={errors.email?.message}
                      {...register('email')}
                    />
                  </Col>
                </Row>
                <Input
                  label="Phone Number"
                  required
                  error={errors.phone?.message}
                  {...register('phone')}
                />
                <Input
                  label="Shipping Address"
                  required
                  error={errors.addressLine?.message}
                  {...register('addressLine')}
                />
                <Row>
                  <Col md={6}>
                    <Input
                      label="City"
                      required
                      error={errors.city?.message}
                      {...register('city')}
                    />
                  </Col>
                  <Col md={6}>
                    <Input
                      label="Postal Code"
                      required
                      error={errors.postalCode?.message}
                      {...register('postalCode')}
                    />
                  </Col>
                </Row>
                <Button
                  type="submit"
                  isLoading={isLoading}
                  disabled={cartDetails.length === 0}
                  className="sk-btn-cta px-4 py-2 fw-semibold"
                >
                  Confirm &amp; Place Order
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={4}>
          <CartSummary
            itemCount={itemCount}
            cartTotal={cartHeader?.cartTotal || 0}
            discount={cartHeader?.discount || 0}
            couponCode={cartHeader?.couponCode || ''}
          />
        </Col>
      </Row>
    </Container>
  );
}

export default CheckoutPage;
