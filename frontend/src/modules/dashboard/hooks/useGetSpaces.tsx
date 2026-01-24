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
    queryFn: async () => {
      try {
        const result = await new DashboardService().getSpaces(page, limit, search, type);
        
        // Debug logging (solo en desarrollo)
        if (import.meta.env.DEV) {
          console.log('useGetSpaces - Service result:', result);
          console.log('useGetSpaces - Spaces array:', result?.data);
        }
        
        return result;
      } catch (err) {
        console.error('useGetSpaces - Error in queryFn:', err);
        throw err;
      }
    },
    retry: 2,
    retryDelay: 1000,
    staleTime: 30000, // Cache por 30 segundos
  });

  // Debug logging (solo en desarrollo)
  if (import.meta.env.DEV) {
    console.log('useGetSpaces - Hook state:', {
      hasData: !!data,
      dataKeys: data ? Object.keys(data) : [],
      spacesLength: data?.data?.length || 0,
      isLoading,
      isError,
      error: error?.message,
    });
  }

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
