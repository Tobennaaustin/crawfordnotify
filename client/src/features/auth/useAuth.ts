import { useNavigate } from 'react-router-dom';
import { isSenderRole } from '@crawfordnotify/shared';
import { useAuthStore } from '../../store/auth.store';
import { connectSocket, disconnectSocket } from '../../lib/socket';
import { queryClient } from '../../lib/queryClient';
import { authApi } from './auth.api';

export const useAuth = () => {
  const navigate = useNavigate();
  const { user, accessToken, setSession, clear } = useAuthStore();

  const login = async (email: string, password: string) => {
    const res = await authApi.login(email, password);
    setSession(res.user, res.accessToken, res.refreshToken);
    connectSocket(res.accessToken);
    navigate('/');
  };

  const register = async (fullName: string, email: string, password: string, departmentId: string) => {
    const res = await authApi.register(fullName, email, password, departmentId);
    setSession(res.user, res.accessToken, res.refreshToken);
    connectSocket(res.accessToken);
    navigate('/');
  };

  const logout = () => {
    clear();
    disconnectSocket();
    queryClient.clear();
    navigate('/login');
  };

  return {
    user,
    isAuthenticated: Boolean(accessToken),
    isSender: user ? isSenderRole(user.role) : false,
    login,
    register,
    logout,
  };
};
