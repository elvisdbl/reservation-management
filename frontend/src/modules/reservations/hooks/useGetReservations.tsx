import { useQuery } from '@tanstack/react-query';
import { reservationsService } from '../services';
import type { ReservationList } from '../../../shared/utils/interfaces/Reservations';

const STALE_TIME_MS = 30_000;

export function useGetReservations(
  page = 1,
  limit = 10,
  search?: string,
  status?: string,
) {
  const { data, isLoading, isError, error } = useQuery<ReservationList | null>({
    queryKey: ['reservations', page, limit, search, status],
    queryFn: () => reservationsService.getReservations(page, limit, search, status),
    staleTime: STALE_TIME_MS,
  });

  return {
    reservations: data?.data ?? [],
    pagination: data
      ? { page: data.page, limit: data.limit, total: data.total, totalPages: data.totalPages }
      : null,
    isLoading,
    isError,
    error,
  };
}
