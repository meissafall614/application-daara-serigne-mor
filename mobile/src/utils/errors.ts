import type { TFunction } from 'i18next';
import { ApiError } from '@/services/http';

export function errorMessage(error: unknown, t: TFunction): string {
  if (error instanceof ApiError) {
    if (error.isNetwork) return t('errors.network');
    if (error.status === 404) return t('errors.notFound');
    if (error.status === 429) return t('errors.tooManyRequests');
    if (error.status >= 500) return t('errors.server');
  }
  return t('errors.generic');
}

export function authErrorMessage(error: unknown, t: TFunction): string {
  if (error instanceof ApiError) {
    if (error.status === 401) return t('auth.errors.invalidCredentials');
    if (error.status === 403) return t('auth.errors.suspended');
    if (error.status === 409) return t('auth.errors.emailTaken');
  }
  return errorMessage(error, t);
}
