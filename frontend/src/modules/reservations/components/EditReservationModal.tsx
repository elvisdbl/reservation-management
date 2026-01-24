import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { useTranslation } from 'react-i18next';
import { useUpdateReservation } from '../hooks/useUpdateReservation';
import { Calendar, Clock, Mail, X } from 'lucide-react';
import type { Reservation } from '../../../shared/utils/interfaces/Reservations';

interface EditReservationModalProps {
  reservation: Reservation;
  isOpen: boolean;
  onClose: () => void;
}

const EditReservationModal = ({
  reservation,
  isOpen,
  onClose,
}: EditReservationModalProps) => {
  const { t } = useTranslation();
  const updateMutation = useUpdateReservation();

  const validationSchema = Yup.object({
    clientEmail: Yup.string()
      .email(t('spaceDetails.invalidEmail'))
      .required(t('spaceDetails.emailRequired')),
    reservationDate: Yup.date()
      .min(new Date(), t('spaceDetails.dateCannotBePast'))
      .required(t('spaceDetails.dateRequired')),
    startTime: Yup.string().required(t('spaceDetails.startTimeRequired')),
    endTime: Yup.string()
      .required(t('spaceDetails.endTimeRequired'))
      .test('is-after-start', t('spaceDetails.endTimeAfterStart'), function (value) {
        const { startTime, reservationDate } = this.parent;
        if (!startTime || !value || !reservationDate) return true;
        const start = new Date(`${reservationDate}T${startTime}`);
        const end = new Date(`${reservationDate}T${value}`);
        return end > start;
      }),
  });

  if (!isOpen) return null;

  const reservationDate = new Date(reservation.reservationDate)
    .toISOString()
    .split('T')[0];
  const startTime = new Date(reservation.startTime)
    .toTimeString()
    .slice(0, 5);
  const endTime = new Date(reservation.endTime).toTimeString().slice(0, 5);
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">{t('reservations.editReservation')}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6">
          <Formik
            initialValues={{
              clientEmail: reservation.clientEmail,
              reservationDate,
              startTime,
              endTime,
            }}
            validationSchema={validationSchema}
            onSubmit={(values, { setSubmitting }) => {
              const startDateTime = new Date(
                `${values.reservationDate}T${values.startTime}`,
              );
              const endDateTime = new Date(
                `${values.reservationDate}T${values.endTime}`,
              );

              updateMutation.mutate(
                {
                  id: reservation.id,
                  data: {
                    clientEmail: values.clientEmail,
                    reservationDate: values.reservationDate,
                    startTime: startDateTime.toISOString(),
                    endTime: endDateTime.toISOString(),
                  },
                },
                {
                  onSuccess: () => {
                    setSubmitting(false);
                    onClose();
                  },
                  onError: () => {
                    setSubmitting(false);
                  },
                },
              );
            }}
          >
            {({ isSubmitting, values, errors, touched }) => (
              <Form className="space-y-5">
                <div className="form-control w-full">
                  <label className="label pb-2">
                    <span className="label-text font-semibold text-sm text-gray-700 flex items-center gap-2">
                      <Mail size={14} className="text-blue-600 flex-shrink-0" />
                      {t('spaceDetails.emailAddress')}
                    </span>
                  </label>
                  <Field
                    type="email"
                    name="clientEmail"
                    className={`input w-full h-11 border-gray-300 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-opacity-20 text-base ${
                      errors.clientEmail && touched.clientEmail
                        ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                        : ''
                    }`}
                    placeholder="your@email.com"
                  />
                  <ErrorMessage
                    name="clientEmail"
                    component="div"
                    className="text-red-600 text-xs mt-1.5"
                  />
                </div>

                <div className="form-control w-full">
                  <label className="label pb-2">
                    <span className="label-text font-semibold text-sm text-gray-700 flex items-center gap-2">
                      <Calendar size={14} className="text-blue-600 flex-shrink-0" />
                      {t('spaceDetails.reservationDate')}
                    </span>
                  </label>
                  <Field
                    type="date"
                    name="reservationDate"
                    className={`input w-full h-11 border-gray-300 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-opacity-20 text-base ${
                      errors.reservationDate && touched.reservationDate
                        ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                        : ''
                    }`}
                    min={today}
                  />
                  <ErrorMessage
                    name="reservationDate"
                    component="div"
                    className="text-red-600 text-xs mt-1.5"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="form-control w-full">
                    <label className="label pb-2">
                      <span className="label-text font-semibold text-sm text-gray-700 flex items-center gap-2">
                        <Clock size={14} className="text-blue-600 flex-shrink-0" />
                        {t('spaceDetails.start')}
                      </span>
                    </label>
                    <Field
                      type="time"
                      name="startTime"
                      className={`input w-full h-11 border-gray-300 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-opacity-20 text-base ${
                        errors.startTime && touched.startTime
                          ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                          : ''
                      }`}
                    />
                    <ErrorMessage
                      name="startTime"
                      component="div"
                      className="text-red-600 text-xs mt-1.5"
                    />
                  </div>

                  <div className="form-control w-full">
                    <label className="label pb-2">
                      <span className="label-text font-semibold text-sm text-gray-700 flex items-center gap-2">
                        <Clock size={14} className="text-blue-600 flex-shrink-0" />
                        {t('spaceDetails.end')}
                      </span>
                    </label>
                    <Field
                      type="time"
                      name="endTime"
                      className={`input w-full h-11 border-gray-300 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-opacity-20 text-base ${
                        errors.endTime && touched.endTime
                          ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                          : ''
                      }`}
                    />
                    <ErrorMessage
                      name="endTime"
                      component="div"
                      className="text-red-600 text-xs mt-1.5"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={onClose}
                    className="btn flex-1 h-11 bg-gray-100 text-gray-700 border-none hover:bg-gray-200 font-medium"
                    disabled={isSubmitting || updateMutation.isPending}
                  >
                    {t('common.cancel')}
                  </button>
                  <button
                    type="submit"
                    className="btn flex-1 h-11 bg-blue-600 text-white border-none hover:bg-blue-700 font-medium flex items-center justify-center gap-2"
                    disabled={isSubmitting || updateMutation.isPending}
                  >
                    {updateMutation.isPending ? (
                      <>
                        <span className="loading loading-spinner loading-sm"></span>
                        <span>{t('reservations.updating')}</span>
                      </>
                    ) : (
                      t('reservations.updateReservation')
                    )}
                  </button>
                </div>
              </Form>
            )}
          </Formik>
        </div>
      </div>
    </div>
  );
};

export default EditReservationModal;
