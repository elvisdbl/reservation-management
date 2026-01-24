import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ReservationsService } from '../services';
import { toast } from 'sonner';
import { useNavigate } from 'react-router';

export const useCreateReservation = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (data: {
      spaceId: number;
      clientEmail: string;
      reservationDate: string;
      startTime: string;
      endTime: string;
      placeId?: number;
    }) => new ReservationsService().createReservation(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
      toast.success(t('reservations.createdSuccess'));
      navigate('/reservations');
    },
    onError: (error: any) => {
      toast.error(error?.message || t('reservations.createError'));
    },
  });
};
