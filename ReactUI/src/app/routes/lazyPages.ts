import { lazy } from 'react';

export const HomePage = lazy(() => import('@/pages/Home/HomePage'));
export const ProductsPage = lazy(() => import('@/pages/Product/ProductsPage'));
export const ProductDetailPage = lazy(() => import('@/pages/Product/ProductDetailPage'));
export const WishlistPage = lazy(() => import('@/pages/Wishlist/WishlistPage'));
export const LoginPage = lazy(() => import('@/pages/Login/LoginPage'));
export const RegisterPage = lazy(() => import('@/pages/Register/RegisterPage'));
export const ForgotPasswordPage = lazy(() => import('@/features/auth/pages/ForgotPasswordPage'));
export const VerifyOtpPage = lazy(() => import('@/features/auth/pages/VerifyOtpPage'));
export const ResetPasswordPage = lazy(() => import('@/features/auth/pages/ResetPasswordPage'));
export const CartPage = lazy(() => import('@/pages/Cart/CartPage'));
export const CheckoutPage = lazy(() => import('@/pages/Checkout/CheckoutPage'));
export const OrdersPage = lazy(() => import('@/features/orders/pages/OrdersPage'));
export const ProfilePage = lazy(() => import('@/features/profile/pages/ProfilePage'));
export const AdminDashboardPage = lazy(() => import('@/features/dashboard/pages/AdminDashboardPage'));
export const AdminProductsPage = lazy(() => import('@/features/dashboard/pages/AdminProductsPage'));
export const AdminCouponsPage = lazy(() => import('@/features/dashboard/pages/AdminCouponsPage'));
export const AdminOrdersPage = lazy(() => import('@/features/dashboard/pages/AdminOrdersPage'));
