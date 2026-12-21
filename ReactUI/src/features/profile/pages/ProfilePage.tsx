import { yupResolver } from '@hookform/resolvers/yup';
import { Badge, Card, Col, Container, Form, ListGroup, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import { Breadcrumb, Button, Input } from '@/components';
import { ROUTE_PATHS } from '@/core/constants/appConstants';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useNotifications } from '@/features/dashboard/hooks/useNotifications';
import {
  addSavedAddress,
  removeSavedAddress,
  selectSavedAddresses,
} from '@/features/profile/store/profileSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

const addressSchema = yup.object({
  label: yup.string().trim().required('Address label is required.'),
  addressLine: yup.string().trim().min(5, 'Street address is required.').required('Street address is required.'),
  city: yup.string().trim().required('City is required.'),
  postalCode: yup.string().trim().min(4, 'Postal code is required.').required('Postal code is required.'),
});

type AddressFormValues = yup.InferType<typeof addressSchema>;

export function ProfilePage() {
  const dispatch = useAppDispatch();
  const { user, logout } = useAuth();
  const { notify } = useNotifications();
  const savedAddresses = useAppSelector(selectSavedAddresses);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddressFormValues>({
    resolver: yupResolver(addressSchema),
    defaultValues: { label: 'Home', addressLine: '', city: '', postalCode: '' },
  });

  const onSaveAddress = (values: AddressFormValues) => {
    dispatch(addSavedAddress(values));
    notify('Delivery address saved.', 'success');
    reset({ label: 'Home', addressLine: '', city: '', postalCode: '' });
  };

  return (
    <Container className="py-4">
      <Breadcrumb items={[{ label: 'Home', to: ROUTE_PATHS.HOME }, { label: 'Profile' }]} />
      <Row className="g-4">
        <Col lg={5}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Header className="bg-white py-3 fw-bold">Account Profile</Card.Header>
            <Card.Body className="d-grid gap-3">
              <div>
                <div className="small text-muted">Full Name</div>
                <div className="fw-semibold">{user?.name || 'N/A'}</div>
              </div>
              <div>
                <div className="small text-muted">Email</div>
                <div className="fw-semibold">{user?.email || 'N/A'}</div>
              </div>
              <div>
                <div className="small text-muted mb-1">Assigned Roles</div>
                <div className="d-flex gap-2">
                  {(user?.roles || []).map((role) => (
                    <Badge key={role} bg="primary">
                      {role}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="pt-2">
                <Button variant="outline-danger" onClick={logout}>
                  Sign Out
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={7}>
          <Card className="border-0 shadow-sm mb-4">
            <Card.Header className="bg-white py-3 fw-bold">
              Saved Delivery Addresses ({savedAddresses.length})
            </Card.Header>
            {savedAddresses.length === 0 ? (
              <Card.Body className="text-muted small">
                No saved addresses yet. Add one below for faster checkout.
              </Card.Body>
            ) : (
              <ListGroup variant="flush">
                {savedAddresses.map((addr) => (
                  <ListGroup.Item
                    key={addr.id}
                    className="d-flex justify-content-between align-items-center"
                  >
                    <div>
                      <Badge bg="light" text="dark" className="border me-2">
                        {addr.label}
                      </Badge>
                      <span>
                        {addr.addressLine}, {addr.city} — {addr.postalCode}
                      </span>
                    </div>
                    <Button
                      size="sm"
                      variant="outline-danger"
                      onClick={() => dispatch(removeSavedAddress(addr.id))}
                    >
                      Remove
                    </Button>
                  </ListGroup.Item>
                ))}
              </ListGroup>
            )}
          </Card>

          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-white py-3 fw-bold">Add Delivery Address</Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit(onSaveAddress)} noValidate>
                <Input label="Label (Home / Work)" required error={errors.label?.message} {...register('label')} />
                <Input label="Street Address" required error={errors.addressLine?.message} {...register('addressLine')} />
                <Row>
                  <Col md={6}>
                    <Input label="City" required error={errors.city?.message} {...register('city')} />
                  </Col>
                  <Col md={6}>
                    <Input label="Postal Code" required error={errors.postalCode?.message} {...register('postalCode')} />
                  </Col>
                </Row>
                <Button type="submit" className="sk-btn-primary">
                  Save Address
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

export default ProfilePage;
