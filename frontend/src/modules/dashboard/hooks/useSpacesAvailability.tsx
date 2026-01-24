import { useQuery } from '@tanstack/react-query';
import { reservationsService } from '../../reservations/services';
import type { Space } from '../../../shared/utils/interfaces/Spaces';

interface UseSpacesAvailabilityProps {
  spaces: Space[];
  enabled?: boolean;
}

const STALE_MS = 30_000;
const REFETCH_MS = 60_000;

export function useSpacesAvailability({ spaces, enabled = true }: UseSpacesAvailabilityProps) {
  const spaceIds = spaces.map((s) => s.id);

  return useQuery({
    queryKey: ['spaces-availability', spaceIds],
    queryFn: () => reservationsService.checkSpacesAvailability(spaceIds),
    enabled: enabled && spaceIds.length > 0,
    staleTime: STALE_MS,
    refetchInterval: REFETCH_MS,
  });
}
