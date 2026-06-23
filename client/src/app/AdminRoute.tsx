import { Navigate, Outlet } from 'react-router-dom';
import { Role } from '@crawfordnotify/shared';
import { useAuthStore } from '../store/auth.store';


/** Restricts admin routes to the system administrator. */
export const AdminRoute = () => {
  const user = useAuthStore((s) => s.user);
  if (!user || user.role !== Role.SUPER_ADMIN) return <Navigate to="/" replace />;
  return <Outlet />;
};