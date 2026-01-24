import { useQuery } from '@tanstack/react-query';
import { DashboardService } from '../services';
import type { SpaceList } from '../../../shared/utils/interfaces/Spaces';

export const useGetSpaces = (
  page = 1,
  limit = 10,
  search?: string,
  type?: string,
) => {
  const { data, isLoading, isError, error } = useQuery<SpaceList>({
    queryKey: ['spaces', page, limit, search, type],
    queryFn: () => new DashboardService().getSpaces(page, limit, search, type),
    retry: 2,
    retryDelay: 1000,
  });

  return {
    spaces: data?.data || [],
    pagination: data
      ? {
          page: data.page,
          limit: data.limit,
          total: data.total,
          totalPages: data.totalPages,
        }
      : null,
    isLoading,
    isError,
    error,
  };
};
