import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '../services';
import type { SpaceList } from '../../../shared/utils/interfaces/Spaces';

const STALE_TIME_MS = 30_000;

export function useGetSpaces(
  page = 1,
  limit = 10,
  search?: string,
  type?: string,
) {
  const { data, isLoading, isError, error } = useQuery<SpaceList | null>({
    queryKey: ['spaces', page, limit, search, type],
    queryFn: () => dashboardService.getSpaces(page, limit, search, type),
    retry: 2,
    retryDelay: 1000,
    staleTime: STALE_TIME_MS,
  });

  return {
    spaces: data?.data ?? [],
    pagination: data
      ? { page: data.page, limit: data.limit, total: data.total, totalPages: data.totalPages }
      : null,
    isLoading,
    isError,
    error,
  };
}
