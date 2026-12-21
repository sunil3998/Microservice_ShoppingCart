import * as yup from 'yup';
import { USER_ROLES } from '@/shared/enums/appEnums';

export const loginSchema = yup.object({
  userName: yup.string().trim().required('Email or username is required.'),
  password: yup
    .string()
    .min(6, 'Password must be at least 6 characters.')
    .required('Password is required.'),
});

export type LoginFormValues = yup.InferType<typeof loginSchema>;

export const registerSchema = yup.object({
  name: yup
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters.')
    .required('Full name is required.'),
  emailId: yup.string().trim().email('Enter a valid email address.').required('Email is required.'),
  phoneNumber: yup
    .string()
    .trim()
    .matches(/^\d{10,15}$/, 'Enter a valid 10-15 digit phone number.')
    .required('Phone number is required.'),
  password: yup
    .string()
    .min(6, 'Password must be at least 6 characters.')
    .required('Password is required.'),
  role: yup
    .mixed<typeof USER_ROLES.CUSTOMER | typeof USER_ROLES.ADMIN>()
    .oneOf([USER_ROLES.CUSTOMER, USER_ROLES.ADMIN])
    .required()
    .default(USER_ROLES.CUSTOMER),
});

export type RegisterFormValues = yup.InferType<typeof registerSchema>;

export const forgotPasswordSchema = yup.object({
  email: yup.string().trim().email('Enter a valid email address.').required('Email is required.'),
});

export type ForgotPasswordFormValues = yup.InferType<typeof forgotPasswordSchema>;

export const verifyOtpSchema = yup.object({
  email: yup.string().trim().email('Enter a valid email address.').required('Email is required.'),
  otp: yup
    .string()
    .trim()
    .matches(/^\d{4,6}$/, 'Enter the 4-6 digit OTP sent to your email.')
    .required('OTP is required.'),
});

export type VerifyOtpFormValues = yup.InferType<typeof verifyOtpSchema>;

export const resetPasswordSchema = yup.object({
  email: yup.string().trim().email('Enter a valid email address.').required('Email is required.'),
  otp: yup.string().trim().required('OTP is required.'),
  newPassword: yup
    .string()
    .min(6, 'New password must be at least 6 characters.')
    .required('New password is required.'),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('newPassword')], 'Passwords must match.')
    .required('Confirm your new password.'),
});

export type ResetPasswordFormValues = yup.InferType<typeof resetPasswordSchema>;
