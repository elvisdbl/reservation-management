import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { reservationsService } from '../services';
import { toast } from 'sonner';
import type { ApiError } from '../../../shared/utils/apiResponse';

export function useDeleteReservation() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => reservationsService.deleteReservation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
      toast.success(t('reservations.deletedSuccess'));
    },
    onError: (e: ApiError) => {
      toast.error(e?.message ?? t('reservations.deleteError'));
    },
  });
}
