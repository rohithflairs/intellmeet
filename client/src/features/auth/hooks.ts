import { useMutation } from '@tanstack/react-query';
import { login, signup, loginDemo, type Credentials, type SignupInput } from './api';

export function useLogin() {
  return useMutation({ mutationFn: (input: Credentials) => login(input) });
}

export function useSignup() {
  return useMutation({ mutationFn: (input: SignupInput) => signup(input) });
}

export function useDemoLogin() {
  return useMutation({ mutationFn: () => loginDemo() });
}
