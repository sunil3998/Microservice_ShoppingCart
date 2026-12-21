import { Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Loader } from '@/components';
import { ROUTE_PATHS } from '@/core/constants/appConstants';
import { adminRoutes } from './AdminRoutes';
import { protectedRoutes } from './ProtectedRoutes';
import { publicRoutes } from './PublicRoutes';

export function AppRoutes() {
  return (
    <Suspense fallback={<Loader message="Loading page..." fullPage />}>
      <Routes>
        {publicRoutes()}
        {protectedRoutes()}
        {adminRoutes()}
        <Route path="*" element={<Navigate to={ROUTE_PATHS.HOME} replace />} />
      </Routes>
    </Suspense>
  );
}
