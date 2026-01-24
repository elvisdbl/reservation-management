import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { AdminService } from '../services';
import type { TelemetryData, DigitalTwin, Alert } from '../services';
import { toast } from 'sonner';

export const useIotTelemetry = (spaceId: number) => {
  return useQuery<TelemetryData | null>({
    queryKey: ['iot-telemetry', spaceId],
    queryFn: () => new AdminService().getTelemetry(spaceId),
    enabled: !!spaceId && spaceId > 0,
    refetchInterval: 5000, // Refetch every 5 seconds
    retry: 1,
    retryOnMount: false,
    staleTime: 3000, // Consider data fresh for 3 seconds
  });
};

export const useDigitalTwin = (spaceId: number) => {
  return useQuery<DigitalTwin>({
    queryKey: ['digital-twin', spaceId],
    queryFn: () => new AdminService().getDigitalTwin(spaceId),
    enabled: !!spaceId && spaceId > 0,
    refetchInterval: 5000,
    retry: 1,
    retryOnMount: false,
  });
};

export const useAlerts = (spaceId: number) => {
  return useQuery<Alert[]>({
    queryKey: ['alerts', spaceId],
    queryFn: () => new AdminService().getAlerts(spaceId),
    enabled: !!spaceId && spaceId > 0,
    refetchInterval: 5000,
    retry: 1,
    retryOnMount: false,
  });
};

export const useUpdateDesired = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ spaceId, payload }: { spaceId: number; payload: {
      samplingIntervalSec?: number;
      co2_alert_threshold?: number;
    } }) => new AdminService().updateDesired(spaceId, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['digital-twin', variables.spaceId] });
      toast.success(t('admin.updateSuccess'));
    },
    onError: (error: any) => {
      toast.error(error?.message || t('admin.updateError'));
    },
  });
};
