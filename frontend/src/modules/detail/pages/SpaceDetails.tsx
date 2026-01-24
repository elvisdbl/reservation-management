import { useParams, Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useGetSpaceDetail } from '../hooks/useGetSpaceDetail';
import { Loader } from '../../../shared/components/ui/Loader';
import { FetchingError } from '../../../shared/components/ui/FetchingError';
import BookingForm from '../components/BookingForm';
import {
  MapPin,
  Users,
  Clock,
  Building2,
  ArrowLeft,
  CheckCircle,
} from 'lucide-react';

const SpaceDetails = () => {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const { space, isLoading, isError, error } = useGetSpaceDetail(Number(id));

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader />
      </div>
    );
  }

  if (isError) {
    return (
      <FetchingError
        message={error?.message || t('spaceDetails.failedToLoadDetails')}
        onRetry={() => window.location.reload()}
      />
    );
  }

  if (!space) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="card-body items-center text-center py-12 sm:py-16 px-4">
          <div className="text-4xl sm:text-5xl mb-4">❌</div>
          <h2 className="text-xl sm:text-2xl font-semibold mb-4 text-gray-900">{t('spaceDetails.spaceNotFound')}</h2>
          <Link to="/" className="btn h-10 sm:h-11 px-4 sm:px-6 bg-blue-600 text-white border-none hover:bg-blue-700 font-medium flex items-center gap-2 text-sm sm:text-base">
            <ArrowLeft size={16} className="flex-shrink-0" />
            <span>{t('spaceDetails.backToSpaces')}</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors text-sm font-medium"
      >
        <ArrowLeft size={16} className="flex-shrink-0" />
        <span>{t('spaceDetails.backToSpaces')}</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Space Information */}
        <div className="lg:col-span-2 space-y-4 sm:space-y-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-4 sm:p-6 lg:p-8">
              <div className="mb-4 sm:mb-6">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-semibold mb-2 sm:mb-3 text-gray-900">
                  {space.name}
                </h1>
                {space.place && (
                  <div className="flex items-center gap-2 text-base sm:text-lg text-gray-600 mb-3 sm:mb-4">
                    <Building2 size={18} className="text-blue-600 flex-shrink-0" />
                    <span className="font-medium">{space.place.name}</span>
                  </div>
                )}
              </div>

              <div className="border-t border-gray-200 pt-4 sm:pt-6 mb-4 sm:mb-6"></div>

              {/* Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 mb-4 sm:mb-6 items-stretch">
                <div className="bg-blue-50 rounded-lg p-4 sm:p-5 border border-blue-100 flex flex-col h-full">
                  <div className="flex items-center gap-2 sm:gap-3 mb-3">
                    <Users size={20} className="text-blue-600 flex-shrink-0" />
                    <div className="text-xs text-gray-600 font-medium uppercase tracking-wide">{t('spaceDetails.capacity')}</div>
                  </div>
                  <div className="flex-1 flex flex-col justify-center">
                    <div className="text-2xl sm:text-3xl font-semibold text-blue-600 mb-1">
                      {space.capacity}
                    </div>
                    <div className="text-xs text-gray-500">{t('spaceDetails.people')}</div>
                  </div>
                </div>

                {space.workingHoursStart && space.workingHoursEnd ? (
                  <div className="bg-gray-50 rounded-lg p-4 sm:p-5 border border-gray-200 flex flex-col h-full">
                    <div className="flex items-center gap-2 sm:gap-3 mb-3">
                      <Clock size={20} className="text-gray-600 flex-shrink-0" />
                      <div className="text-xs text-gray-600 font-medium uppercase tracking-wide">{t('spaceDetails.hours')}</div>
                    </div>
                    <div className="flex-1 flex flex-col justify-center">
                      <div className="text-2xl sm:text-3xl font-semibold text-gray-900 mb-1">
                        {space.workingHoursStart.slice(0, 5)}
                      </div>
                      <div className="text-xs text-gray-500">
                        {t('spaceDetails.to')} {space.workingHoursEnd.slice(0, 5)}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-gray-50 rounded-lg p-4 sm:p-5 border border-gray-200 flex flex-col h-full opacity-50">
                    <div className="flex items-center gap-2 sm:gap-3 mb-3">
                      <Clock size={20} className="text-gray-600 flex-shrink-0" />
                      <div className="text-xs text-gray-600 font-medium uppercase tracking-wide">Hours</div>
                    </div>
                    <div className="flex-1 flex flex-col justify-center">
                      <div className="text-2xl sm:text-3xl font-semibold text-gray-900 mb-1">
                        N/A
                      </div>
                      <div className="text-xs text-gray-500">{t('spaceDetails.notAvailable')}</div>
                    </div>
                  </div>
                )}

                {space.reference ? (
                  <div className="bg-gray-50 rounded-lg p-4 sm:p-5 border border-gray-200 flex flex-col h-full sm:col-span-2 md:col-span-1">
                    <div className="flex items-center gap-2 sm:gap-3 mb-3">
                      <MapPin size={20} className="text-gray-600 flex-shrink-0" />
                      <div className="text-xs text-gray-600 font-medium uppercase tracking-wide">Location</div>
                    </div>
                    <div className="flex-1 flex flex-col justify-center">
                      <div className="text-2xl sm:text-3xl font-semibold text-gray-900 break-words">
                        {space.reference}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-gray-50 rounded-lg p-4 sm:p-5 border border-gray-200 flex flex-col h-full sm:col-span-2 md:col-span-1 opacity-50">
                    <div className="flex items-center gap-2 sm:gap-3 mb-3">
                      <MapPin size={20} className="text-gray-600 flex-shrink-0" />
                      <div className="text-xs text-gray-600 font-medium uppercase tracking-wide">Location</div>
                    </div>
                    <div className="flex-1 flex flex-col justify-center">
                      <div className="text-2xl sm:text-3xl font-semibold text-gray-900 break-words">
                        N/A
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {space.description && (
                <>
                  <div className="border-t border-gray-200 pt-4 sm:pt-6"></div>
                  <div>
                    <h2 className="font-semibold text-lg sm:text-xl mb-2 sm:mb-3 flex items-center gap-2 text-gray-900">
                      <CheckCircle size={18} className="text-blue-600 flex-shrink-0" />
                      {t('spaceDetails.description')}
                    </h2>
                    <p className="text-sm sm:text-base text-gray-700 leading-relaxed">
                      {space.description}
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Booking Form */}
        <div className="lg:col-span-1">
          <BookingForm spaceId={space.id} />
        </div>
      </div>
    </div>
  );
};

export default SpaceDetails;
