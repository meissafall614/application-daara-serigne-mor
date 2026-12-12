import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/services/api';
import type { BrochureItem, CategoryItem, Paginated } from '@/types/api';
import { buildQuery } from '@/utils/query';

export const BROCHURES_PAGE_SIZE = 20;

export interface BrochureFilters {
  search: string;
  categoryId: number | null;
  language: 'fr' | 'ar' | null;
}

export function useBrochureList(filters: BrochureFilters) {
  return useInfiniteQuery({
    queryKey: ['brochures', 'list', filters] as const,
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      apiFetch<Paginated<BrochureItem>>(
        `/brochures${buildQuery({
          page: pageParam,
          limit: BROCHURES_PAGE_SIZE,
          search: filters.search,
          categoryId: filters.categoryId,
          language: filters.language,
        })}`,
      ),
    getNextPageParam: (last) => (last.page * last.limit < last.total ? last.page + 1 : undefined),
  });
}

export function useBrochure(id: number) {
  return useQuery({
    queryKey: ['brochures', 'detail', id] as const,
    queryFn: () => apiFetch<BrochureItem>(`/brochures/${id}`),
    enabled: Number.isInteger(id) && id > 0,
  });
}

export function useBrochureCategories() {
  return useQuery({
    queryKey: ['categories', 'brochure'] as const,
    queryFn: () => apiFetch<CategoryItem[]>('/categories?type=brochure'),
    staleTime: 10 * 60_000,
  });
}

export function useLatestBrochures(limit: number) {
  return useQuery({
    queryKey: ['home', 'brochures', limit] as const,
    queryFn: () => apiFetch<Paginated<BrochureItem>>(`/brochures?limit=${limit}`),
    select: (page) => page.items,
  });
}
