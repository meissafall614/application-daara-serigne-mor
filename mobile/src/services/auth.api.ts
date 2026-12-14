import type { AuthResponse, AuthUser, TokenPair } from '@/types/api';
import { apiFetch } from './api';

export const authApi = {
  login: (email: string, password: string) =>
    apiFetch<AuthResponse>('/auth/login', { method: 'POST', body: { email, password }, auth: false }),

  register: (input: { fullName: string; email: string; password: string; acceptTerms: true }) =>
    apiFetch<AuthResponse>('/auth/register', { method: 'POST', body: input, auth: false }),

  logout: (refreshToken: string) =>
    apiFetch<void>('/auth/logout', {
      method: 'POST',
      body: { refreshToken },
      auth: false,
      timeoutMs: 5_000,
    }),

  me: (timeoutMs?: number) => apiFetch<AuthUser>('/auth/me', { timeoutMs }),

  updateProfile: (fullName: string) =>
    apiFetch<AuthUser>('/auth/me', { method: 'PATCH', body: { fullName } }),

  changePassword: (currentPassword: string, newPassword: string) =>
    apiFetch<TokenPair>('/auth/change-password', {
      method: 'POST',
      body: { currentPassword, newPassword },
    }),

  deleteAccount: (password: string) =>
    apiFetch<void>('/auth/delete-account', { method: 'POST', body: { password } }),
};
