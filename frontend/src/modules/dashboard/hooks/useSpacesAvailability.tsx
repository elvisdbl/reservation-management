import { useQuery } from '@tanstack/react-query';
import { ReservationsService } from '../../reservations/services';
import type { Space } from '../../../shared/utils/interfaces/Spaces';

interface UseSpacesAvailabilityProps {
  spaces: Space[];
  enabled?: boolean;
}

export const useSpacesAvailability = ({ spaces, enabled = true }: UseSpacesAvailabilityProps) => {
  const spaceIds = spaces.map((s) => s.id);

  return useQuery({
    queryKey: ['spaces-availability', spaceIds],
    queryFn: () => new ReservationsService().checkSpacesAvailability(spaceIds),
    enabled: enabled && spaceIds.length > 0,
    staleTime: 30000, // 30 seconds
    refetchInterval: 60000, // Refetch every minute to keep availability up to date
  });
};
