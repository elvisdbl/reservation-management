import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ReservationsService } from '../services';
import { toast } from 'sonner';

export const useUpdateReservation = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: {
        spaceId?: number;
        clientEmail?: string;
        reservationDate?: string;
        startTime?: string;
        endTime?: string;
        placeId?: number;
      };
    }) => new ReservationsService().updateReservation(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
      toast.success(t('reservations.updatedSuccess'));
    },
    onError: (error: any) => {
      toast.error(error?.message || t('reservations.updateError'));
    },
  });
};
