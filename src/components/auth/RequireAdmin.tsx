import { Navigate, Outlet } from 'react-router-dom';
import { getDefaultRouteForRole } from '../../config/navigation';
import { useAuth } from '../../context/AuthContext';

export function RequireAdmin() {
  const { user } = useAuth();

  if (user?.role !== 'admin') {
    return <Navigate to={getDefaultRouteForRole(user?.role ?? 'user')} replace />;
  }

  return <Outlet />;
}
