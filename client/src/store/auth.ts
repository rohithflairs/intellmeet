import { create } from 'zustand';
import axios from 'axios';
import { config } from '@/config';
import type { AuthResponse, User } from '@/types';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  status: 'idle' | 'loading' | 'authenticated' | 'unauthenticated';
  setSession: (data: AuthResponse) => void;
  clear: () => void;
  /** Ask the backend for a fresh access token using the refresh cookie. */
  refresh: () => Promise<string | null>;
  /** Restore a session on app load (silent refresh). */
  bootstrap: () => Promise<void>;
}

// A bare axios call (no interceptors) to avoid recursion during refresh.
const bare = axios.create({ baseURL: `${config.apiUrl}/api`, withCredentials: true });

export const useAuth = create<AuthState>((set, get) => ({
  user: null,
  accessToken: null,
  status: 'idle',

  setSession: (data) =>
    set({ user: data.user, accessToken: data.accessToken, status: 'authenticated' }),

  clear: () => set({ user: null, accessToken: null, status: 'unauthenticated' }),

  refresh: async () => {
    try {
      const { data } = await bare.post<AuthResponse>('/auth/refresh');
      set({ user: data.user, accessToken: data.accessToken, status: 'authenticated' });
      return data.accessToken;
    } catch {
      set({ user: null, accessToken: null, status: 'unauthenticated' });
      return null;
    }
  },

  bootstrap: async () => {
    if (get().status === 'loading') return;
    set({ status: 'loading' });
    const token = await get().refresh();
    if (!token) set({ status: 'unauthenticated' });
  },
}));
