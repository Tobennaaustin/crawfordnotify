import { useEffect } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/auth.store';
import { getSocket, connectSocket } from '../lib/socket';

/** Gate for authenticated areas; also ensures the realtime socket is live. */
export const ProtectedRoute = () => {
  const { accessToken } = useAuthStore();

  useEffect(() => {
    if (accessToken && !getSocket()) connectSocket(accessToken);
  }, [accessToken]);

  if (!accessToken) return <Navigate to="/login" replace />;
  return <Outlet />;
};
