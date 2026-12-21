import type { ReactNode } from 'react';
import { Route } from 'react-router-dom';
import { ProtectedRoute } from '@/components';
import { ROUTE_PATHS } from '@/core/constants/appConstants';
import { CustomerLayout } from '@/layouts/CustomerLayout/CustomerLayout';
import { CartPage, CheckoutPage, OrdersPage, ProfilePage } from './lazyPages';

export function protectedRoutes(): ReactNode {
  return (
    <Route element={<ProtectedRoute />}>
      <Route element={<CustomerLayout />}>
        <Route path={ROUTE_PATHS.CART} element={<CartPage />} />
        <Route path={ROUTE_PATHS.CHECKOUT} element={<CheckoutPage />} />
        <Route path={ROUTE_PATHS.ORDERS} element={<OrdersPage />} />
        <Route path={ROUTE_PATHS.PROFILE} element={<ProfilePage />} />
      </Route>
    </Route>
  );
}
