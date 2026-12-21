import { yupResolver } from '@hookform/resolvers/yup';
import { useState } from 'react';
import { Alert, Form } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button, Input } from '@/components';
import { ROUTE_PATHS } from '@/core/constants/appConstants';
import { confirmPasswordReset } from '@/features/auth/store/authSlice';
import {
  type ResetPasswordFormValues,
  resetPasswordSchema,
} from '@/features/auth/validation/authSchemas';
import { useNotifications } from '@/features/dashboard/hooks/useNotifications';
import { useAppDispatch } from '@/store/hooks';

interface ResetLocationState {
  email?: string;
  otp?: string;
}

export function ResetPasswordPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { notify } = useNotifications();
  const [submitError, setSubmitError] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const locationState = location.state as ResetLocationState | null;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: yupResolver(resetPasswordSchema),
    defaultValues: {
      email: locationState?.email || '',
      otp: locationState?.otp || '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: ResetPasswordFormValues) => {
    setSubmitError('');
    setIsSubmitting(true);
    try {
      await dispatch(
        confirmPasswordReset({
          email: values.email,
          otp: values.otp,
          newPassword: values.newPassword,
        }),
      ).unwrap();
      notify('Password updated. Please sign in.', 'success');
      navigate(ROUTE_PATHS.LOGIN, { replace: true });
    } catch (err: unknown) {
      setSubmitError(String(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <h4 className="fw-bold mb-1">Reset Password</h4>
      <p className="text-muted small mb-4">Choose a new strong password for your account</p>

      {submitError && <Alert variant="danger">{submitError}</Alert>}

      <Form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Input
          label="Email"
          type="email"
          required
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          label="OTP Code"
          required
          error={errors.otp?.message}
          {...register('otp')}
        />
        <Input
          label="New Password"
          type="password"
          required
          error={errors.newPassword?.message}
          {...register('newPassword')}
        />
        <Input
          label="Confirm Password"
          type="password"
          required
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        <Button type="submit" isLoading={isSubmitting} className="sk-btn-cta w-100 fw-semibold">
          Reset Password
        </Button>
      </Form>
    </div>
  );
}

export default ResetPasswordPage;
