import { useQuery } from '@tanstack/react-query';
import { ReservationsService } from '../services';
import type { ReservationList } from '../../../shared/utils/interfaces/Reservations';

export const useGetReservations = (
  page = 1,
  limit = 10,
  search?: string,
  status?: string,
) => {
  const { data, isLoading, isError, error } = useQuery<ReservationList>({
    queryKey: ['reservations', page, limit, search, status],
    queryFn: () => new ReservationsService().getReservations(page, limit, search, status),
  });

  return {
    reservations: data?.data || [],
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
