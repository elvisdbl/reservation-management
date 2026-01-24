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
  const today = new Date().toISOString().split('T')[0];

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
      
      const startParts = startTime.split(':');
      const endParts = value.split(':');
      
      if (startParts.length !== 2 || endParts.length !== 2) return true;
      
      const startDateTime = new Date(`${reservationDate}T${startTime}:00`);
      const endDateTime = new Date(`${reservationDate}T${value}:00`);
      
      if (isNaN(startDateTime.getTime()) || isNaN(endDateTime.getTime())) return true;
      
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
          validationSchema={validationSchema}
          onSubmit={(values, { setSubmitting }) => {
            const startDateTime = new Date(
              `${values.reservationDate}T${values.startTime}`,
            );
            const endDateTime = new Date(
              `${values.reservationDate}T${values.endTime}`,
            );

            createMutation.mutate({
              spaceId,
              clientEmail: values.clientEmail,
              reservationDate: values.reservationDate,
              startTime: startDateTime.toISOString(),
              endTime: endDateTime.toISOString(),
            });
            setSubmitting(false);
          }}
        >
          {({ isSubmitting, values, errors, touched }) => (
            <Form className="space-y-4 sm:space-y-5">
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
                  min={today}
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

              {values.startTime && values.endTime && values.reservationDate && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-2.5 sm:p-3">
                  <div className="flex items-center gap-2 text-xs sm:text-sm">
                    <CheckCircle size={14} className="text-blue-600 flex-shrink-0" />
                    <span className="text-gray-700">
                      {t('spaceDetails.duration')}:{' '}
                      <span className="font-semibold text-blue-600">
                        {Math.round(
                          (new Date(
                            `${values.reservationDate}T${values.endTime}`,
                          ).getTime() -
                            new Date(
                              `${values.reservationDate}T${values.startTime}`,
                            ).getTime()) /
                            (1000 * 60 * 60),
                        )}{' '}
                        {t('spaceDetails.hoursUnit')}
                      </span>
                    </span>
                  </div>
                </div>
              )}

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
