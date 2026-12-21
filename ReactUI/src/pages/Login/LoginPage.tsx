import { yupResolver } from '@hookform/resolvers/yup';
import { Alert, Form } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button, Input } from '@/components';
import { ROUTE_PATHS } from '@/core/constants/appConstants';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { type LoginFormValues, loginSchema } from '@/features/auth/validation/authSchemas';
import { useNotifications } from '@/features/dashboard/hooks/useNotifications';

interface LocationState {
  from?: { pathname?: string };
}

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isLoading, error, clearError } = useAuth();
  const { notify } = useNotifications();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: yupResolver(loginSchema),
    defaultValues: { userName: '', password: '' },
  });

  const onSubmit = async (values: LoginFormValues) => {
    clearError();
    try {
      await login(values);
      notify('Welcome back to ShopKart!', 'success');
      const state = location.state as LocationState | null;
      const redirectTo = state?.from?.pathname || ROUTE_PATHS.HOME;
      navigate(redirectTo, { replace: true });
    } catch {
      // Error state is handled in authSlice
    }
  };

  return (
    <div>
      <h4 className="fw-bold mb-1">Login</h4>
      <p className="text-muted small mb-4">Sign in with your ShopKart account</p>

      {error && <Alert variant="danger">{error}</Alert>}

      <Form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Input
          label="Email / Username"
          placeholder="you@example.com"
          required
          error={errors.userName?.message}
          {...register('userName')}
        />
        <Input
          label="Password"
          type="password"
          placeholder="Enter password"
          required
          error={errors.password?.message}
          {...register('password')}
        />

        <div className="d-flex justify-content-end mb-3">
          <Link to={ROUTE_PATHS.FORGOT_PASSWORD} className="small text-decoration-none">
            Forgot Password?
          </Link>
        </div>

        <Button type="submit" isLoading={isLoading} className="sk-btn-cta w-100 fw-semibold py-2">
          Login
        </Button>
      </Form>

      <div className="text-center mt-4 small">
        New to ShopKart?{' '}
        <Link to={ROUTE_PATHS.REGISTER} className="fw-semibold text-decoration-none">
          Create an account
        </Link>
      </div>
    </div>
  );
}

export default LoginPage;
