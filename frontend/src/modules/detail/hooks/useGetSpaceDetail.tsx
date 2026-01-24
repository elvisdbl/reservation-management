import { useQuery } from '@tanstack/react-query';
import { detailService } from '../services';
import type { Space } from '../../../shared/utils/interfaces/Spaces';

export function useGetSpaceDetail(id: number) {
  const { data, isLoading, isError, error } = useQuery<Space | null>({
    queryKey: ['space', id],
    queryFn: () => detailService.getSpace(id),
    enabled: Boolean(id),
  });

  return { space: data ?? null, isLoading, isError, error };
}
