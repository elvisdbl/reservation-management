import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { reservationsService, type UpdateReservationInput } from '../services';
import { toast } from 'sonner';
import type { ApiError } from '../../../shared/utils/apiResponse';

export function useUpdateReservation() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateReservationInput }) =>
      reservationsService.updateReservation(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
      toast.success(t('reservations.updatedSuccess'));
    },
    onError: (e: ApiError) => {
      toast.error(e?.message ?? t('reservations.updateError'));
    },
  });
}
