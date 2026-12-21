import * as yup from 'yup';

export const checkoutSchema = yup.object({
  name: yup.string().trim().min(2, 'Full name is required.').required('Full name is required.'),
  email: yup.string().trim().email('Enter a valid email address.').required('Email is required.'),
  phone: yup
    .string()
    .trim()
    .matches(/^\d{10,15}$/, 'Enter a valid 10-15 digit phone number.')
    .required('Phone number is required.'),
  addressLine: yup
    .string()
    .trim()
    .min(5, 'Shipping address is required.')
    .required('Shipping address is required.'),
  city: yup.string().trim().required('City is required.'),
  postalCode: yup
    .string()
    .trim()
    .min(4, 'Valid postal code is required.')
    .required('Postal code is required.'),
});

export type CheckoutFormValues = yup.InferType<typeof checkoutSchema>;
