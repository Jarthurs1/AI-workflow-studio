import { Navigate } from 'react-router-dom';
import { DashboardPage } from '../../pages/DashboardPage';
import { useAuth } from '../../context/AuthContext';

export function HomeRedirect() {
  const { user } = useAuth();

  if (user?.role === 'admin') {
    return <DashboardPage />;
  }

  return <Navigate to="/skills" replace />;
}
