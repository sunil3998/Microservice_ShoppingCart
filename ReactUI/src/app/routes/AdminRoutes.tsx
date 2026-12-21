import type { ReactNode } from 'react';
import { Route } from 'react-router-dom';
import { ProtectedRoute } from '@/components';
import { ROUTE_PATHS } from '@/core/constants/appConstants';
import { AdminLayout } from '@/layouts/AdminLayout/AdminLayout';
import { USER_ROLES } from '@/shared/enums/appEnums';
import { AdminCouponsPage, AdminDashboardPage, AdminOrdersPage, AdminProductsPage } from './lazyPages';

export function adminRoutes(): ReactNode {
  return (
    <Route element={<ProtectedRoute requiredRoles={[USER_ROLES.ADMIN]} />}>
      <Route element={<AdminLayout />}>
        <Route path={ROUTE_PATHS.ADMIN_DASHBOARD} element={<AdminDashboardPage />} />
        <Route path={ROUTE_PATHS.ADMIN_PRODUCTS} element={<AdminProductsPage />} />
        <Route path={ROUTE_PATHS.ADMIN_COUPONS} element={<AdminCouponsPage />} />
        <Route path={ROUTE_PATHS.ADMIN_ORDERS} element={<AdminOrdersPage />} />
      </Route>
    </Route>
  );
}
