import type { OrderStatus, ToastVariant, UserRole } from '../enums/appEnums';

export interface ApiResponse<T = unknown> {
  readonly isSuccess: boolean;
  readonly result: T | null;
  readonly message: string;
}

export interface RawAspNetResponse<T = unknown> {
  isSuccess?: boolean;
  IsSuccess?: boolean;
  result?: T | null;
  Result?: T | null;
  message?: string;
  Message?: string;
}

export interface AuthUser {
  readonly id: string;
  readonly email: string;
  readonly name: string;
  roles: string[];
  readonly exp?: number | null;
}

export interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  resetEmail: string;
  isOtpVerified: boolean;
}

export interface LoginRequest {
  readonly userName: string;
  readonly password: string;
}

export interface LoginResponse {
  readonly token: string;
  readonly refreshToken: string | null;
  readonly user: AuthUser;
}

export interface BackendLoginResult {
  readonly user?: string;
  readonly token?: string;
  readonly refreshToken?: string;
}

export interface RefreshTokenResponse {
  readonly token: string;
  readonly refreshToken?: string;
}

export interface RegisterRequest {
  readonly emailId: string;
  readonly name: string;
  readonly phoneNumber: string;
  readonly password: string;
  readonly role?: UserRole;
}

export interface AssignRoleRequest {
  readonly emailId: string;
  readonly role: UserRole;
}

export interface ForgotPasswordRequest {
  readonly email: string;
}

export interface VerifyOtpRequest {
  readonly email: string;
  readonly otp: string;
}

export interface ResetPasswordRequest {
  readonly email: string;
  readonly otp: string;
  readonly newPassword: string;
}

export interface Product {
  readonly id: number;
  readonly name: string;
  readonly price: number;
  readonly description: string;
  readonly categoryName: string;
  readonly imageUrl?: string | null;
  readonly imageLocalPath?: string | null;
  readonly isActive?: boolean;
  readonly rating?: number;
  readonly reviewCount?: number;
  readonly originalPrice?: number;
}

export interface ProductRequest {
  readonly id?: number;
  readonly name: string;
  readonly price: number;
  readonly description: string;
  readonly categoryName: string;
  readonly imageUrl?: string | null;
  readonly imageLocalPath?: string | null;
  readonly imageFile?: File | null;
  readonly isActive?: boolean;
}

export type ProductResponse = Product;

export interface Category {
  readonly id: string;
  readonly name: string;
  readonly icon: string;
  readonly tagline: string;
}

export interface CartHeader {
  id: number;
  userId?: string | null;
  couponCode?: string | null;
  discount: number;
  cartTotal: number;
  name?: string | null;
  phone?: string | null;
  email?: string | null;
}

export interface CartDetails {
  id: number;
  cartHeaderId: number;
  productId: number;
  product?: Product | null;
  count: number;
}

export interface Cart {
  cartHeader: CartHeader;
  cartDetails: CartDetails[];
}

export interface OrderDetails {
  readonly orderDetailsId: number;
  readonly ordertHeaderId: number;
  readonly productId: number;
  readonly product?: Product | null;
  readonly count: number;
  readonly productName?: string | null;
  readonly price: number;
}

export interface OrderHeader {
  readonly orderHeaderId: number;
  readonly userId?: string | null;
  readonly couponCode?: string | null;
  readonly name?: string | null;
  readonly phone?: string | null;
  readonly email?: string | null;
  readonly discount?: string | null;
  readonly orderTotal: number;
  readonly orderTime: string;
  readonly orderStatus: OrderStatus | string;
  readonly paymentStatus?: string;
  orderDetails?: OrderDetails[] | null;
}

export interface Coupon {
  readonly id: number;
  readonly title: string;
  readonly type: string;
  readonly discount: number;
  readonly minimumAmount: number;
  readonly isActive: boolean;
}

export interface CouponRequest {
  readonly id?: number;
  readonly title: string;
  readonly type: string;
  readonly discount: number;
  readonly minimumAmount: number;
  readonly isActive: boolean;
}

export interface ProductReview {
  readonly rating: number;
  readonly title: string;
  readonly comment: string;
  readonly author: string;
  readonly createdAt: string;
}

export interface SavedAddress {
  readonly id: number;
  readonly label: string;
  readonly addressLine: string;
  readonly city: string;
  readonly postalCode: string;
}

export interface ToastMessage {
  readonly id: number;
  readonly title: string;
  readonly message: string;
  readonly variant: ToastVariant;
}
