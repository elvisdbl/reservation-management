import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { useTranslation } from 'react-i18next';
import { useCreateReservation } from '../../reservations/hooks/useCreateReservation';
import { Calendar, Clock, Mail, CheckCircle, FileText } from 'lucide-react';

interface BookingFormProps {
  spaceId: number;
}

const BookingForm = ({ spaceId }: BookingFormProps) => {
  const { t } = useTranslation();
  const createMutation = useCreateReservation();
  
  // Helper function to get local date string (YYYY-MM-DD) without timezone issues
  const getLocalDateString = (date: Date | string): string => {
    const d = typeof date === 'string' ? new Date(date) : date;
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const today = getLocalDateString(new Date());

  const validationSchema = Yup.object({
    clientEmail: Yup.string()
      .email(t('spaceDetails.invalidEmail'))
      .required(t('spaceDetails.emailRequired')),
    reservationDate: Yup.string()
      .test('not-past', t('spaceDetails.dateCannotBePast'), function (value) {
        if (!value) return true;
        
        // Parse date components to avoid timezone issues
        const dateParts = value.split('-');
        if (dateParts.length !== 3) return true;
        
        const [year, month, day] = dateParts.map(Number);
        if (isNaN(year) || isNaN(month) || isNaN(day)) return true;
        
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
        
        const startDateTime = new Date(year, month - 1, day, startHour, startMinute);
        const endDateTime = new Date(year, month - 1, day, endHour, endMinute);
        
        // Validate dates are valid
        if (isNaN(startDateTime.getTime()) || isNaN(endDateTime.getTime())) {
          return true;
        }
        
        return endDateTime > startDateTime;
      }),
  });

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 lg:sticky lg:top-24">
      <div className="p-4 sm:p-6">
        <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
          <div className="bg-blue-600 p-2 sm:p-2.5 rounded-lg flex-shrink-0">
            <FileText className="text-white" size={18} />
          </div>
          <h2 className="text-lg sm:text-xl font-semibold text-gray-900">{t('spaceDetails.reservationRequest')}</h2>
        </div>
        <p className="text-xs sm:text-sm text-gray-600 mb-4 sm:mb-6">
          {t('spaceDetails.completeForm')}
        </p>

        <Formik
          initialValues={{
            clientEmail: '',
            reservationDate: today,
            startTime: '09:00',
            endTime: '10:00',
          }}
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
              
              // Validate date is not in the past (compare only dates, not times)
              const selectedDateOnly = new Date(year, month - 1, day);
              selectedDateOnly.setHours(0, 0, 0, 0);
              const todayOnly = new Date();
              todayOnly.setHours(0, 0, 0, 0);
              
              if (selectedDateOnly < todayOnly) {
                setFieldError('reservationDate', t('spaceDetails.dateCannotBePast'));
                setSubmitting(false);
                return;
              }
              
              // Validate end time is after start time
              if (endDateTime <= startDateTime) {
                setFieldError('endTime', t('spaceDetails.endTimeAfterStart'));
                setSubmitting(false);
                return;
              }

              createMutation.mutate({
                spaceId,
                clientEmail: values.clientEmail,
                reservationDate: values.reservationDate,
                startTime: startDateTime.toISOString(),
                endTime: endDateTime.toISOString(),
              });
              setSubmitting(false);
            } catch (error) {
              console.error('Error al procesar la reserva:', error);
              setFieldError('reservationDate', 'Error al procesar los datos');
              setSubmitting(false);
            }
          }}
        >
          {({ isSubmitting, values, errors, touched }) => (
            <Form className="space-y-4 sm:space-y-5" noValidate>
              <div className="form-control w-full">
                <label className="label pb-1 sm:pb-2">
                  <span className="label-text font-semibold text-xs sm:text-sm text-gray-700 flex items-center gap-2">
                    <Mail size={14} className="text-blue-600 flex-shrink-0" />
                    {t('spaceDetails.emailAddress')}
                  </span>
                </label>
                <Field
                  type="email"
                  name="clientEmail"
                  className={`input w-full h-10 sm:h-11 border-gray-300 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-opacity-20 text-sm sm:text-base ${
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
                <label className="label pb-1 sm:pb-2">
                  <span className="label-text font-semibold text-xs sm:text-sm text-gray-700 flex items-center gap-2">
                    <Calendar size={14} className="text-blue-600 flex-shrink-0" />
                    {t('spaceDetails.reservationDate')}
                  </span>
                </label>
                <Field
                  type="date"
                  name="reservationDate"
                  className={`input w-full h-10 sm:h-11 border-gray-300 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-opacity-20 text-sm sm:text-base ${
                    errors.reservationDate && touched.reservationDate
                      ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                      : ''
                  }`}
                  onInvalid={(e: React.InvalidEvent<HTMLInputElement>) => {
                    e.preventDefault(); // Prevent browser's default validation message
                    e.stopPropagation(); // Stop event propagation
                  }}
                />
                <ErrorMessage
                  name="reservationDate"
                  component="div"
                  className="text-red-600 text-xs mt-1.5"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div className="form-control w-full">
                  <label className="label pb-1 sm:pb-2">
                    <span className="label-text font-semibold text-xs sm:text-sm text-gray-700 flex items-center gap-2">
                      <Clock size={14} className="text-blue-600 flex-shrink-0" />
                      {t('spaceDetails.start')}
                    </span>
                  </label>
                  <Field
                    type="time"
                    name="startTime"
                    className={`input w-full h-10 sm:h-11 border-gray-300 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-opacity-20 text-sm sm:text-base ${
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
                  <label className="label pb-1 sm:pb-2">
                    <span className="label-text font-semibold text-xs sm:text-sm text-gray-700 flex items-center gap-2">
                      <Clock size={14} className="text-blue-600 flex-shrink-0" />
                      {t('spaceDetails.end')}
                    </span>
                  </label>
                  <Field
                    type="time"
                    name="endTime"
                    className={`input w-full h-10 sm:h-11 border-gray-300 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-opacity-20 text-sm sm:text-base ${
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

              {values.startTime && values.endTime && values.reservationDate && (() => {
                try {
                  const dateParts = values.reservationDate.split('-');
                  const startParts = values.startTime.split(':');
                  const endParts = values.endTime.split(':');
                  
                  if (dateParts.length === 3 && startParts.length === 2 && endParts.length === 2) {
                    const [year, month, day] = dateParts.map(Number);
                    const [startHour, startMinute] = startParts.map(Number);
                    const [endHour, endMinute] = endParts.map(Number);
                    
                    if (!isNaN(year) && !isNaN(month) && !isNaN(day) && 
                        !isNaN(startHour) && !isNaN(startMinute) && 
                        !isNaN(endHour) && !isNaN(endMinute)) {
                      const startDateTime = new Date(year, month - 1, day, startHour, startMinute);
                      const endDateTime = new Date(year, month - 1, day, endHour, endMinute);
                      
                      if (!isNaN(startDateTime.getTime()) && !isNaN(endDateTime.getTime())) {
                        const durationHours = Math.round(
                          (endDateTime.getTime() - startDateTime.getTime()) / (1000 * 60 * 60)
                        );
                        
                        return (
                          <div className="bg-blue-50 border border-blue-200 rounded-lg p-2.5 sm:p-3">
                            <div className="flex items-center gap-2 text-xs sm:text-sm">
                              <CheckCircle size={14} className="text-blue-600 flex-shrink-0" />
                              <span className="text-gray-700">
                                {t('spaceDetails.duration')}:{' '}
                                <span className="font-semibold text-blue-600">
                                  {durationHours} {t('spaceDetails.hoursUnit')}
                                </span>
                              </span>
                            </div>
                          </div>
                        );
                      }
                    }
                  }
                  return null;
                } catch {
                  return null;
                }
              })()}

              <div className="form-control mt-4 sm:mt-6">
                <button
                  type="submit"
                  className="btn w-full h-10 sm:h-11 bg-blue-600 text-white border-none hover:bg-blue-700 shadow-sm font-medium flex items-center justify-center gap-2 text-sm sm:text-base"
                  disabled={isSubmitting || createMutation.isPending}
                >
                  {createMutation.isPending ? (
                    <>
                      <span className="loading loading-spinner loading-sm"></span>
                      <span>{t('spaceDetails.processing')}</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle size={16} className="flex-shrink-0" />
                      <span>{t('spaceDetails.submitReservation')}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="text-xs text-gray-500 text-center mt-3 sm:mt-4">
                {t('spaceDetails.terms')}
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default BookingForm;
