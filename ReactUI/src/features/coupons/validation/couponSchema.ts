import * as yup from 'yup';

export const couponSchema = yup.object({
  title: yup
    .string()
    .trim()
    .min(2, 'Coupon code is required.')
    .max(100, 'Coupon code cannot exceed 100 characters.')
    .required('Coupon code is required.'),
  type: yup
    .string()
    .trim()
    .required('Coupon type is required.'),
  discount: yup
    .number()
    .typeError('Discount must be a valid number.')
    .positive('Discount must be greater than zero.')
    .required('Discount is required.'),
  minimumAmount: yup
    .number()
    .typeError('Minimum amount must be a valid number.')
    .min(0, 'Minimum amount cannot be negative.')
    .required('Minimum amount is required.'),
  isActive: yup.boolean().required().default(true),
});

export type CouponFormValues = yup.InferType<typeof couponSchema>;
