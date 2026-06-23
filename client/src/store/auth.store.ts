import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AuthUser, isSenderRole } from '@crawfordnotify/shared';

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  setSession: (user: AuthUser, accessToken: string, refreshToken: string) => void;
  clear: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      setSession: (user, accessToken, refreshToken) => set({ user, accessToken, refreshToken }),
      clear: () => set({ user: null, accessToken: null, refreshToken: null }),
    }),
    { name: 'crawfordnotify-auth' },
  ),
);

export const selectIsSender = (state: AuthState): boolean =>
  state.user ? isSenderRole(state.user.role) : false;
