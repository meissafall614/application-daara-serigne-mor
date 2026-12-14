import { Redirect } from 'expo-router';
import { ReactNode } from 'react';
import { useAuthStore } from '@/store/auth.store';

/** Renvoie vers l'accueil si la session se termine pendant que l'écran est ouvert (ex. compte supprimé). */
export function RequireAuth({ children }: { children: ReactNode }) {
  const status = useAuthStore((state) => state.status);
  if (status === 'anonymous') return <Redirect href="/" />;
  return <>{children}</>;
}
