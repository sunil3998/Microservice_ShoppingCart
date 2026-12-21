import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ROUTE_PATHS } from '@/core/constants/appConstants';
import { useAuth } from '@/features/auth/hooks/useAuth';

export interface ProtectedRouteProps {
  readonly requiredRoles?: readonly string[];
}

export function ProtectedRoute({ requiredRoles = [] }: ProtectedRouteProps) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to={ROUTE_PATHS.LOGIN} state={{ from: location }} replace />;
  }

  if (requiredRoles.length > 0) {
    const userRoles = (user?.roles || []).map((r) => String(r).toUpperCase());
    const hasAccess = requiredRoles.some((role) =>
      userRoles.includes(String(role).toUpperCase()),
    );
    if (!hasAccess) {
      return <Navigate to={ROUTE_PATHS.HOME} replace />;
    }
  }

  return <Outlet />;
}
