import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { config } from '@/config';
import { useAuth } from '@/store/auth';

/** Axios instance pointed at the backend API. Sends cookies for refresh token. */
export const api = axios.create({
  baseURL: `${config.apiUrl}/api`,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

// Attach the in-memory access token to every request.
api.interceptors.request.use((cfg) => {
  const token = useAuth.getState().accessToken;
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

// On a 401, try to refresh the access token once, then replay the request.
let refreshing: Promise<string | null> | null = null;

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    const status = error.response?.status;
    const isAuthCall = original?.url?.includes('/auth/');

    if (status === 401 && original && !original._retry && !isAuthCall) {
      original._retry = true;
      try {
        refreshing = refreshing ?? useAuth.getState().refresh();
        const token = await refreshing;
        refreshing = null;
        if (token) {
          original.headers.Authorization = `Bearer ${token}`;
          return api(original);
        }
      } catch {
        refreshing = null;
        useAuth.getState().clear();
      }
    }
    return Promise.reject(error);
  },
);

/** Normalize an axios error into a readable message. */
export function apiErrorMessage(err: unknown, fallback = 'Something went wrong'): string {
  if (axios.isAxiosError(err)) {
    return (err.response?.data as { message?: string })?.message ?? err.message ?? fallback;
  }
  return fallback;
}
