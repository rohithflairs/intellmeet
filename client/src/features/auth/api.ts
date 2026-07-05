import { api } from '@/lib/api';
import { useAuth } from '@/store/auth';
import type { AuthResponse, User } from '@/types';

export interface Credentials {
  email: string;
  password: string;
}
export interface SignupInput extends Credentials {
  name: string;
}

export async function login(input: Credentials): Promise<User> {
  const { data } = await api.post<AuthResponse>('/auth/login', input);
  useAuth.getState().setSession(data);
  return data.user;
}

export async function signup(input: SignupInput): Promise<User> {
  const { data } = await api.post<AuthResponse>('/auth/register', input);
  useAuth.getState().setSession(data);
  return data.user;
}

/** One-click demo login (seeded account) — satisfies "no mandatory sign-up". */
export async function loginDemo(): Promise<User> {
  const { data } = await api.post<AuthResponse>('/auth/demo');
  useAuth.getState().setSession(data);
  return data.user;
}

export async function logout(): Promise<void> {
  try {
    await api.post('/auth/logout');
  } finally {
    useAuth.getState().clear();
  }
}

export async function updateProfile(input: Partial<Pick<User, 'name' | 'title' | 'avatarUrl'>>) {
  const { data } = await api.patch<{ user: User }>('/auth/me', input);
  const current = useAuth.getState();
  if (current.accessToken) {
    useAuth.getState().setSession({ user: data.user, accessToken: current.accessToken });
  }
  return data.user;
}
