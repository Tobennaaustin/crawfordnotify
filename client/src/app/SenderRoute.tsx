import { Navigate, Outlet } from 'react-router-dom';
import { isSenderRole } from '@crawfordnotify/shared';
import { useAuthStore } from '../store/auth.store';

/** Restricts compose/management routes to verified sender roles. */
export const SenderRoute = () => {
  const user = useAuthStore((s) => s.user);
  if (!user || !isSenderRole(user.role)) return <Navigate to="/" replace />;
  return <Outlet />;
};
