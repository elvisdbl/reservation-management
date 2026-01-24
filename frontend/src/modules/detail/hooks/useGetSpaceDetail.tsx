import { useQuery } from '@tanstack/react-query';
import { DetailService } from '../services';
import type { Space } from '../../../shared/utils/interfaces/Spaces';

export const useGetSpaceDetail = (id: number) => {
  const { data, isLoading, isError, error } = useQuery<Space>({
    queryKey: ['space', id],
    queryFn: () => new DetailService().getSpace(id),
    enabled: !!id,
  });

  return {
    space: data,
    isLoading,
    isError,
    error,
  };
};
