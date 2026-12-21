import * as yup from 'yup';

export const MAX_PRODUCT_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_PRODUCT_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
] as const;
export const ALLOWED_PRODUCT_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'] as const;
export const PRODUCT_IMAGE_ACCEPT = '.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp';

const PRODUCT_IMAGE_TYPE_ERROR = 'Only JPG, JPEG, PNG, and WebP images are allowed.';
const PRODUCT_IMAGE_SIZE_ERROR = 'Image size must not exceed 5 MB.';

export function validateProductImageFile(file: File | null | undefined): string | null {
  if (!file) {
    return null;
  }

  const lowerName = file.name.toLowerCase();
  const hasValidExtension = ALLOWED_PRODUCT_IMAGE_EXTENSIONS.some((ext) =>
    lowerName.endsWith(ext),
  );
  const lowerType = file.type.toLowerCase();
  const hasValidMime =
    lowerType === '' ||
    ALLOWED_PRODUCT_IMAGE_MIME_TYPES.some((mime) => mime === lowerType);

  if (!hasValidExtension || !hasValidMime) {
    return PRODUCT_IMAGE_TYPE_ERROR;
  }

  if (file.size > MAX_PRODUCT_IMAGE_SIZE_BYTES) {
    return PRODUCT_IMAGE_SIZE_ERROR;
  }

  return null;
}

export const productSchema = yup.object({
  name: yup
    .string()
    .trim()
    .min(2, 'Product name is required.')
    .required('Product name is required.'),
  categoryName: yup.string().trim().required('Category is required.'),
  price: yup
    .number()
    .typeError('Price must be a valid number.')
    .positive('Price must be greater than zero.')
    .required('Price is required.'),
  description: yup
    .string()
    .trim()
    .min(5, 'Description is required.')
    .required('Description is required.'),
  imageUrl: yup.string().trim().optional().default(''),
  imageFile: yup
    .mixed<File>()
    .nullable()
    .optional()
    .test('fileType', PRODUCT_IMAGE_TYPE_ERROR, (value) => {
      if (!value) return true;
      return validateProductImageFile(value) !== PRODUCT_IMAGE_TYPE_ERROR;
    })
    .test('fileSize', PRODUCT_IMAGE_SIZE_ERROR, (value) => {
      if (!value) return true;
      return value.size <= MAX_PRODUCT_IMAGE_SIZE_BYTES;
    }),
  isActive: yup.boolean().required().default(true),
});

export type ProductFormValues = yup.InferType<typeof productSchema>;

export const reviewSchema = yup.object({
  rating: yup.number().min(1).max(5).required('Rating is required.'),
  title: yup.string().trim().min(2, 'Title is required.').required('Title is required.'),
  comment: yup
    .string()
    .trim()
    .min(5, 'Review comment is required.')
    .required('Review comment is required.'),
});

export type ReviewFormValues = yup.InferType<typeof reviewSchema>;
