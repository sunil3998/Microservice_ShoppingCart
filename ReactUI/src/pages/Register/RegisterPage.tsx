import { yupResolver } from '@hookform/resolvers/yup';
import { Alert, Form } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Input, Select, type SelectOption } from '@/components';
import { ROUTE_PATHS } from '@/core/constants/appConstants';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { type RegisterFormValues, registerSchema } from '@/features/auth/validation/authSchemas';
import { useNotifications } from '@/features/dashboard/hooks/useNotifications';
import { USER_ROLES } from '@/shared/enums/appEnums';

const ROLE_OPTIONS: readonly SelectOption[] = [
  { value: USER_ROLES.CUSTOMER, label: 'Customer' },
  { value: USER_ROLES.ADMIN, label: 'Admin' },
];

export function RegisterPage() {
  const navigate = useNavigate();
  const { register: registerAccount, isLoading, error, clearError } = useAuth();
  const { notify } = useNotifications();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: yupResolver(registerSchema),
    defaultValues: {
      name: '',
      emailId: '',
      phoneNumber: '',
      password: '',
      role: USER_ROLES.CUSTOMER,
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    clearError();
    try {
      await registerAccount(values);
      notify('Registration successful. Please log in.', 'success');
      navigate(ROUTE_PATHS.LOGIN, { replace: true });
    } catch {
      // Error state is handled in authSlice
    }
  };

  return (
    <div>
      <h4 className="fw-bold mb-1">Create Account</h4>
      <p className="text-muted small mb-4">Sign up to start shopping with ShopKart</p>

      {error && <Alert variant="danger">{error}</Alert>}

      <Form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Input
          label="Full Name"
          placeholder="John Doe"
          required
          error={errors.name?.message}
          {...register('name')}
        />
        <Input
          label="Email Address"
          type="email"
          placeholder="john@example.com"
          required
          error={errors.emailId?.message}
          {...register('emailId')}
        />
        <Input
          label="Phone Number"
          placeholder="9876543210"
          required
          error={errors.phoneNumber?.message}
          {...register('phoneNumber')}
        />
        <Input
          label="Password"
          type="password"
          placeholder="Minimum 6 characters"
          required
          error={errors.password?.message}
          {...register('password')}
        />
        <Select
          label="Account Role"
          options={ROLE_OPTIONS}
          error={errors.role?.message}
          {...register('role')}
        />

        <Button type="submit" isLoading={isLoading} className="sk-btn-cta w-100 fw-semibold py-2">
          Register
        </Button>
      </Form>

      <div className="text-center mt-4 small">
        Already have an account?{' '}
        <Link to={ROUTE_PATHS.LOGIN} className="fw-semibold text-decoration-none">
          Existing User? Log in
        </Link>
      </div>
    </div>
  );
}

export default RegisterPage;
