import { yupResolver } from '@hookform/resolvers/yup';
import { useState } from 'react';
import { Alert, Form } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Input } from '@/components';
import { ROUTE_PATHS } from '@/core/constants/appConstants';
import { requestPasswordReset, setResetEmail } from '@/features/auth/store/authSlice';
import {
  type ForgotPasswordFormValues,
  forgotPasswordSchema,
} from '@/features/auth/validation/authSchemas';
import { useNotifications } from '@/features/dashboard/hooks/useNotifications';
import { useAppDispatch } from '@/store/hooks';

export function ForgotPasswordPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { notify } = useNotifications();
  const [submitError, setSubmitError] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: yupResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    setSubmitError('');
    setIsSubmitting(true);
    try {
      await dispatch(requestPasswordReset(values)).unwrap();
      dispatch(setResetEmail(values.email));
      notify('OTP sent if an account exists for that email.', 'info');
      navigate(ROUTE_PATHS.VERIFY_OTP);
    } catch (err: unknown) {
      setSubmitError(String(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <h4 className="fw-bold mb-1">Forgot Password</h4>
      <p className="text-muted small mb-4">Enter your registered email to receive an OTP</p>

      {submitError && <Alert variant="danger">{submitError}</Alert>}

      <Form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Input
          label="Registered Email"
          type="email"
          placeholder="you@example.com"
          required
          error={errors.email?.message}
          {...register('email')}
        />
        <Button type="submit" isLoading={isSubmitting} className="sk-btn-primary w-100 fw-semibold">
          Send OTP
        </Button>
      </Form>

      <div className="text-center mt-3 small">
        <Link to={ROUTE_PATHS.LOGIN} className="text-decoration-none">
          Back to Login
        </Link>
      </div>
    </div>
  );
}

export default ForgotPasswordPage;
