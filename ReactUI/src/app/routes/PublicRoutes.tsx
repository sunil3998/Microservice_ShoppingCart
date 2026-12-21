import type { ReactNode } from 'react';
import { Route } from 'react-router-dom';
import { ROUTE_PATHS } from '@/core/constants/appConstants';
import { AuthLayout } from '@/layouts/AuthLayout/AuthLayout';
import { CustomerLayout } from '@/layouts/CustomerLayout/CustomerLayout';
import {
  ForgotPasswordPage,
  HomePage,
  LoginPage,
  ProductDetailPage,
  ProductsPage,
  RegisterPage,
  ResetPasswordPage,
  VerifyOtpPage,
  WishlistPage,
} from './lazyPages';

export function publicRoutes(): ReactNode {
  return (
    <>
      <Route element={<CustomerLayout />}>
        <Route path={ROUTE_PATHS.HOME} element={<HomePage />} />
        <Route path={ROUTE_PATHS.PRODUCTS} element={<ProductsPage />} />
        <Route path={ROUTE_PATHS.PRODUCT_DETAIL} element={<ProductDetailPage />} />
        <Route path={ROUTE_PATHS.WISHLIST} element={<WishlistPage />} />
      </Route>

      <Route element={<AuthLayout />}>
        <Route path={ROUTE_PATHS.LOGIN} element={<LoginPage />} />
        <Route path={ROUTE_PATHS.REGISTER} element={<RegisterPage />} />
        <Route path={ROUTE_PATHS.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />
        <Route path={ROUTE_PATHS.VERIFY_OTP} element={<VerifyOtpPage />} />
        <Route path={ROUTE_PATHS.RESET_PASSWORD} element={<ResetPasswordPage />} />
      </Route>
    </>
  );
}
