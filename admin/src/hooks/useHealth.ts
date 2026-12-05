import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/services/api';

export type HealthResponse = { status: string; database: 'up' | 'down' };

export function useHealth() {
  return useQuery({
    queryKey: ['health'],
    queryFn: () => apiFetch<HealthResponse>('/health'),
    retry: false,
    refetchInterval: 30_000,
  });
}
