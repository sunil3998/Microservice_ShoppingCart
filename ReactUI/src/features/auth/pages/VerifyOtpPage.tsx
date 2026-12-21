import { yupResolver } from '@hookform/resolvers/yup';
import { useState } from 'react';
import { Alert, Form } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { Button, Input } from '@/components';
import { ROUTE_PATHS } from '@/core/constants/appConstants';
import { verifyResetOtp } from '@/features/auth/store/authSlice';
import {
  type VerifyOtpFormValues,
  verifyOtpSchema,
} from '@/features/auth/validation/authSchemas';
import { useNotifications } from '@/features/dashboard/hooks/useNotifications';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

export function VerifyOtpPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { notify } = useNotifications();
  const savedEmail = useAppSelector((state) => state.auth.resetEmail);
  const [submitError, setSubmitError] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<VerifyOtpFormValues>({
    resolver: yupResolver(verifyOtpSchema),
    defaultValues: { email: savedEmail || '', otp: '' },
  });

  const onSubmit = async (values: VerifyOtpFormValues) => {
    setSubmitError('');
    setIsSubmitting(true);
    try {
      await dispatch(verifyResetOtp(values)).unwrap();
      notify('OTP verified. Set your new password.', 'success');
      navigate(ROUTE_PATHS.RESET_PASSWORD, { state: values });
    } catch (err: unknown) {
      setSubmitError(String(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <h4 className="fw-bold mb-1">Verify OTP</h4>
      <p className="text-muted small mb-4">Enter the verification code sent to your email</p>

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
          placeholder="6-digit OTP"
          required
          error={errors.otp?.message}
          {...register('otp')}
        />
        <Button type="submit" isLoading={isSubmitting} className="sk-btn-primary w-100 fw-semibold">
          Verify OTP
        </Button>
      </Form>
    </div>
  );
}

export default VerifyOtpPage;
