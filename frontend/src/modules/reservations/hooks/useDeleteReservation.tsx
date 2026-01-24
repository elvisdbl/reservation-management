import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ReservationsService } from '../services';
import { toast } from 'sonner';

export const useDeleteReservation = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => new ReservationsService().deleteReservation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
      toast.success(t('reservations.deletedSuccess'));
    },
    onError: (error: any) => {
      toast.error(error?.message || t('reservations.deleteError'));
    },
  });
};
