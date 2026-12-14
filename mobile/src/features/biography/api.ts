import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/services/api';
import type { BiographySectionItem } from '@/types/api';

export function useBiography() {
  return useQuery({
    queryKey: ['biography'] as const,
    queryFn: () => apiFetch<BiographySectionItem[]>('/biography'),
    staleTime: 10 * 60_000,
  });
}
