import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { reservationsService, type CreateReservationInput } from '../services';
import { toast } from 'sonner';
import { useNavigate } from 'react-router';
import type { ApiError } from '../../../shared/utils/apiResponse';

export function useCreateReservation() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (data: CreateReservationInput) =>
      reservationsService.createReservation(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
      toast.success(t('reservations.createdSuccess'));
      navigate('/reservations');
    },
    onError: (e: ApiError) => {
      toast.error(e?.message ?? t('reservations.createError'));
    },
  });
}
