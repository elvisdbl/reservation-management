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

  if (!isOpen) return null;

  // Helper function to get local date string (YYYY-MM-DD) without timezone issues
  const getLocalDateString = (date: Date | string): string => {
    const d = typeof date === 'string' ? new Date(date) : date;
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Helper function to get local time string (HH:mm) without timezone issues
  const getLocalTimeString = (date: Date | string): string => {
    const d = typeof date === 'string' ? new Date(date) : date;
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  const reservationDate = getLocalDateString(reservation.reservationDate);
  const startTime = getLocalTimeString(reservation.startTime);
  const endTime = getLocalTimeString(reservation.endTime);
  const today = getLocalDateString(new Date());
  const originalDate = reservationDate; // Store original date for comparison

  // Create validation schema with access to original date
  const validationSchema = Yup.object({
    clientEmail: Yup.string()
      .email(t('spaceDetails.invalidEmail'))
      .required(t('spaceDetails.emailRequired')),
    reservationDate: Yup.string()
      .test('not-past', t('spaceDetails.dateCannotBePast'), function (value) {
        if (!value) return true;
        
        // Parse date components to avoid timezone issues
        const dateParts = value.split('-');
        const originalParts = originalDate.split('-');
        
        if (dateParts.length !== 3 || originalParts.length !== 3) return true;
        
        const [year, month, day] = dateParts.map(Number);
        const [origYear, origMonth, origDay] = originalParts.map(Number);
        
        if (isNaN(year) || isNaN(month) || isNaN(day)) return true;
        
        // If the date hasn't changed from the original, allow it (even if it's in the past)
        // This allows editing other fields without changing the date
        if (year === origYear && month === origMonth && day === origDay) {
          return true;
        }
        
        // If the date has changed, validate that the new date is today or in the future
        // Create dates in local timezone by using Date constructor with separate components
        const selectedDate = new Date(year, month - 1, day);
        selectedDate.setHours(0, 0, 0, 0);
        
        const todayDate = new Date();
        todayDate.setHours(0, 0, 0, 0);
        
        return selectedDate >= todayDate;
      })
      .required(t('spaceDetails.dateRequired')),
    startTime: Yup.string().required(t('spaceDetails.startTimeRequired')),
    endTime: Yup.string()
      .required(t('spaceDetails.endTimeRequired'))
      .test('is-after-start', t('spaceDetails.endTimeAfterStart'), function (value) {
        const { startTime, reservationDate } = this.parent;
        if (!startTime || !value || !reservationDate) return true;
        
        // Validate format
        const dateParts = reservationDate.split('-');
        const startParts = startTime.split(':');
        const endParts = value.split(':');
        
        if (dateParts.length !== 3 || startParts.length !== 2 || endParts.length !== 2) {
          return true; // Skip validation if format is invalid (let other validators handle it)
        }
        
        // Create dates in local timezone by using Date constructor with separate components
        const [year, month, day] = dateParts.map(Number);
        const [startHour, startMinute] = startParts.map(Number);
        const [endHour, endMinute] = endParts.map(Number);
        
        // Validate that numbers are valid
        if (isNaN(year) || isNaN(month) || isNaN(day) || 
            isNaN(startHour) || isNaN(startMinute) || 
            isNaN(endHour) || isNaN(endMinute)) {
          return true;
        }
        
        const start = new Date(year, month - 1, day, startHour, startMinute);
        const end = new Date(year, month - 1, day, endHour, endMinute);
        
        // Validate dates are valid
        if (isNaN(start.getTime()) || isNaN(end.getTime())) {
          return true;
        }
        
        return end > start;
      }),
  });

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
            enableReinitialize={false}
            validateOnMount={false}
            validateOnBlur={true}
            validateOnChange={false}
            validationSchema={validationSchema}
            onSubmit={(values, { setSubmitting, setFieldError }) => {
              try {
                // Validate and parse date components
                const dateParts = values.reservationDate.split('-');
                const startParts = values.startTime.split(':');
                const endParts = values.endTime.split(':');
                
                if (dateParts.length !== 3 || startParts.length !== 2 || endParts.length !== 2) {
                  setFieldError('reservationDate', 'Formato de fecha inválido');
                  setSubmitting(false);
                  return;
                }
                
                // Create dates in local timezone to avoid timezone issues
                const [year, month, day] = dateParts.map(Number);
                const [startHour, startMinute] = startParts.map(Number);
                const [endHour, endMinute] = endParts.map(Number);
                
                // Validate numbers
                if (isNaN(year) || isNaN(month) || isNaN(day) || 
                    isNaN(startHour) || isNaN(startMinute) || 
                    isNaN(endHour) || isNaN(endMinute)) {
                  setFieldError('reservationDate', 'Valores de fecha u hora inválidos');
                  setSubmitting(false);
                  return;
                }
                
                const startDateTime = new Date(year, month - 1, day, startHour, startMinute);
                const endDateTime = new Date(year, month - 1, day, endHour, endMinute);
                
                // Validate dates
                if (isNaN(startDateTime.getTime()) || isNaN(endDateTime.getTime())) {
                  setFieldError('reservationDate', 'Fecha u hora inválida');
                  setSubmitting(false);
                  return;
                }
                
                // Validate end time is after start time
                if (endDateTime <= startDateTime) {
                  setFieldError('endTime', t('spaceDetails.endTimeAfterStart'));
                  setSubmitting(false);
                  return;
                }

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
              } catch (error) {
                console.error('Error al procesar la reserva:', error);
                setFieldError('reservationDate', 'Error al procesar los datos');
                setSubmitting(false);
              }
            }}
          >
            {({ isSubmitting, errors, touched, setFieldTouched }) => (
              <Form className="space-y-5" noValidate>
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
                    onInvalid={(e: React.InvalidEvent<HTMLInputElement>) => {
                      e.preventDefault(); // Prevent browser's default validation message
                      e.stopPropagation(); // Stop event propagation
                    }}
                    onBlur={(e: React.FocusEvent<HTMLInputElement>) => {
                      // Only validate on blur if the value has changed
                      const currentValue = e.target.value;
                      if (currentValue !== originalDate) {
                        setFieldTouched('reservationDate', true);
                      }
                    }}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                      // Mark as touched when user changes the value
                      setFieldTouched('reservationDate', true);
                    }}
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
