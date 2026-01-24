import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { adminService, type TelemetryData, type DigitalTwin, type Alert, type UpdateDesiredPayload } from '../services';
import { toast } from 'sonner';
import type { ApiError } from '../../../shared/utils/apiResponse';

const REFETCH_MS = 5_000;
const STALE_MS = 3_000;

const enabled = (spaceId: number) => spaceId > 0;

export function useIotTelemetry(spaceId: number) {
  return useQuery<TelemetryData | null>({
    queryKey: ['iot-telemetry', spaceId],
    queryFn: () => adminService.getTelemetry(spaceId),
    enabled: enabled(spaceId),
    refetchInterval: REFETCH_MS,
    retry: 1,
    retryOnMount: false,
    staleTime: STALE_MS,
  });
}

export function useDigitalTwin(spaceId: number) {
  return useQuery<DigitalTwin | null>({
    queryKey: ['digital-twin', spaceId],
    queryFn: () => adminService.getDigitalTwin(spaceId),
    enabled: enabled(spaceId),
    refetchInterval: REFETCH_MS,
    retry: 1,
    retryOnMount: false,
  });
}

export function useAlerts(spaceId: number) {
  return useQuery<Alert[]>({
    queryKey: ['alerts', spaceId],
    queryFn: () => adminService.getAlerts(spaceId),
    enabled: enabled(spaceId),
    refetchInterval: REFETCH_MS,
    retry: 1,
    retryOnMount: false,
  });
}

export function useUpdateDesired() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ spaceId, payload }: { spaceId: number; payload: UpdateDesiredPayload }) =>
      adminService.updateDesired(spaceId, payload),
    onSuccess: (_, { spaceId }) => {
      queryClient.invalidateQueries({ queryKey: ['digital-twin', spaceId] });
      toast.success(t('admin.updateSuccess'));
    },
    onError: (e: ApiError) => {
      toast.error(e?.message ?? t('admin.updateError'));
    },
  });
}
