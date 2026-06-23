import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { ApiResponse } from '@crawfordnotify/shared';
import { useAuthStore } from '../store/auth.store';

/** Shared axios instance. The dev server proxies /api to the backend. */
export const api: AxiosInstance = axios.create({ baseURL: '/api' });

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshing: Promise<string | null> | null = null;

const refreshAccessToken = async (): Promise<string | null> => {
  const { refreshToken, setSession, clear } = useAuthStore.getState();
  if (!refreshToken) return null;
  try {
    // Bare axios call so this request skips the interceptors above.
    const res = await axios.post<ApiResponse<{ user: unknown; accessToken: string; refreshToken: string }>>(
      '/api/auth/refresh',
      { refreshToken },
    );
    if (res.data.success) {
      const { user, accessToken, refreshToken: next } = res.data.data;
      setSession(user as never, accessToken, next);
      return accessToken;
    }
    clear();
    return null;
  } catch {
    clear();
    return null;
  }
};

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig & { _retried?: boolean };
    const isAuthCall = original?.url?.includes('/auth/');
    if (error.response?.status === 401 && original && !original._retried && !isAuthCall) {
      original._retried = true;
      refreshing = refreshing ?? refreshAccessToken();
      const token = await refreshing;
      refreshing = null;
      if (token) {
        original.headers.Authorization = `Bearer ${token}`;
        return api(original);
      }
    }
    return Promise.reject(error);
  },
);

/** Unwraps the success envelope, throwing the API message on failure. */
export const unwrap = <T>(res: { data: ApiResponse<T> }): T => {
  if (res.data.success) return res.data.data;
  throw new Error(res.data.error.message);
};

/** Pulls a human-readable message out of any thrown axios/API error. */
export const errorMessage = (err: unknown): string => {
  if (axios.isAxiosError(err)) {
    const body = err.response?.data as ApiResponse<unknown> | undefined;
    if (body && !body.success) return body.error.message;
    return err.message;
  }
  return err instanceof Error ? err.message : 'Something went wrong';
};
