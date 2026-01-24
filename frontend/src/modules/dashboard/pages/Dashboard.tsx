import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import SpaceCard from '../components/SpaceCard';
import { useGetSpaces } from '../hooks/useGetSpaces';
import { useSpacesAvailability } from '../hooks/useSpacesAvailability';
import { Loader } from '../../../shared/components/ui/Loader';
import { FetchingError } from '../../../shared/components/ui/FetchingError';
import { Search, Building2, Filter, ChevronDown } from 'lucide-react';
import type { Space } from '../../../shared/utils/interfaces/Spaces';

const SpacesGrid = ({ spaces, availabilityData }: { spaces: Space[]; availabilityData?: Record<number, any[]> }) => {
  return (
    <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
      {spaces.map((space, index) => {
        const activeReservations = availabilityData?.[space.id] || [];
        const isAvailable = activeReservations.length === 0;
        
        return (
          <div
            key={space.id}
            className="animate-fade-in"
            style={{ animationDelay: `${index * 0.05}s` }}
          >
            <SpaceCard space={space} isAvailable={isAvailable} />
          </div>
        );
      })}
    </div>
  );
};

const Dashboard = () => {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState<string>('all');
  const [isAvailabilityDropdownOpen, setIsAvailabilityDropdownOpen] = useState(false);

  const { spaces, isLoading, isError, error, pagination } = useGetSpaces(
    page,
    6,
    searchTerm.trim() || undefined,
  );

  const { data: availabilityData } = useSpacesAvailability({
    spaces,
    enabled: spaces.length > 0,
  });

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setPage(1);
  };

  const handleAvailabilityChange = (availability: string) => {
    setAvailabilityFilter(availability);
    setPage(1);
    setIsAvailabilityDropdownOpen(false);
  };

  const filteredSpaces = useMemo(() => {
    if (availabilityFilter === 'all') return spaces;

    return spaces.filter((space) => {
      const activeReservations = availabilityData?.[space.id] || [];
      const isAvailable = activeReservations.length === 0;

      if (availabilityFilter === 'available') return isAvailable;
      if (availabilityFilter === 'occupied') return !isAvailable;
      return true;
    });
  }, [spaces, availabilityData, availabilityFilter]);

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      {/* Hero Section with Gradient */}
      <div className="bg-gradient-to-r from-purple-50 via-blue-50 to-purple-50 rounded-xl shadow-sm border border-purple-100 p-6 sm:p-8 lg:p-10">
        <div className="flex items-start gap-3 mb-4">
          <div className="bg-gradient-to-br from-purple-600 to-blue-600 p-2 rounded-lg shadow-sm">
            <span className="text-white text-lg">✨</span>
          </div>
          <span className="text-sm font-semibold text-purple-700 bg-purple-100 px-3 py-1 rounded-full">
            {t('dashboard.premium')}
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-3 text-gray-900">
          {t('dashboard.title').split(' ').slice(0, -2).join(' ')}{' '}
          <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
            {t('dashboard.title').split(' ').slice(-2).join(' ')}
          </span>
        </h1>
        <p className="text-base sm:text-lg text-gray-600 max-w-2xl">
          {t('dashboard.subtitle')}
        </p>
      </div>

      {/* Search and Filters Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 sm:p-4">
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
          {/* Search Input */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 flex-shrink-0" size={18} />
            <input
              type="text"
              placeholder={t('dashboard.searchPlaceholder')}
              className="input input-bordered w-full pl-9 sm:pl-12 h-10 sm:h-11 border-gray-300 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-opacity-20 text-sm sm:text-base"
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
            />
          </div>

          {/* Availability Filter Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsAvailabilityDropdownOpen(!isAvailabilityDropdownOpen)}
              className="btn h-10 sm:h-11 px-4 sm:px-6 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium flex items-center gap-2 text-sm sm:text-base"
            >
              <Filter size={16} className="flex-shrink-0" />
              <span>
                {availabilityFilter === 'all'
                  ? t('dashboard.allAvailability')
                  : availabilityFilter === 'available'
                    ? t('dashboard.available')
                    : t('dashboard.occupied')}
              </span>
              <ChevronDown size={16} className="flex-shrink-0" />
            </button>

            {isAvailabilityDropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setIsAvailabilityDropdownOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-20">
                  <button
                    onClick={() => handleAvailabilityChange('all')}
                    className={`w-full text-left px-4 py-2 flex items-center gap-3 hover:bg-gray-50 transition-colors ${
                      availabilityFilter === 'all'
                        ? 'bg-purple-50 text-purple-700 font-semibold'
                        : 'text-gray-700'
                    }`}
                  >
                    {availabilityFilter === 'all' && (
                      <span className="text-purple-600">✓</span>
                    )}
                    <span>{t('dashboard.allAvailability')}</span>
                  </button>
                  <button
                    onClick={() => handleAvailabilityChange('available')}
                    className={`w-full text-left px-4 py-2 flex items-center gap-3 hover:bg-gray-50 transition-colors ${
                      availabilityFilter === 'available'
                        ? 'bg-purple-50 text-purple-700 font-semibold'
                        : 'text-gray-700'
                    }`}
                  >
                    {availabilityFilter === 'available' && (
                      <span className="text-purple-600">✓</span>
                    )}
                    <span>{t('dashboard.available')}</span>
                  </button>
                  <button
                    onClick={() => handleAvailabilityChange('occupied')}
                    className={`w-full text-left px-4 py-2 flex items-center gap-3 hover:bg-gray-50 transition-colors ${
                      availabilityFilter === 'occupied'
                        ? 'bg-purple-50 text-purple-700 font-semibold'
                        : 'text-gray-700'
                    }`}
                  >
                    {availabilityFilter === 'occupied' && (
                      <span className="text-purple-600">✓</span>
                    )}
                    <span>{t('dashboard.occupied')}</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Results Count */}
      {!isLoading && !isError && filteredSpaces.length > 0 && (
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2 text-sm sm:text-base text-gray-700 font-semibold">
            <Building2 size={20} className="text-purple-600" />
            <span>
              {t('dashboard.availableSpaces')} <span className="text-purple-600">({filteredSpaces.length})</span>
            </span>
          </div>
        </div>
      )}

      {/* Content */}
      {isLoading ? (
        <div className="flex justify-center items-center py-20">
          <Loader />
        </div>
      ) : isError ? (
        <FetchingError
          message={error?.message || `${t('common.failedToLoad')} ${t('dashboard.availableSpaces').toLowerCase()}`}
          onRetry={() => window.location.reload()}
        />
      ) : (
        <>
          {filteredSpaces.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="card-body items-center text-center py-12 sm:py-16 px-4">
                <div className="text-4xl sm:text-5xl mb-4">🔍</div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2 text-gray-900">
                  {searchTerm || availabilityFilter !== 'all'
                    ? t('dashboard.noSpacesFound')
                    : t('dashboard.noSpacesAvailable')}
                </h3>
                <p className="text-sm sm:text-base text-gray-600 mb-4">
                  {searchTerm || availabilityFilter !== 'all'
                    ? t('dashboard.tryAdjusting')
                    : t('dashboard.checkBackLater')}
                </p>
                {(searchTerm || availabilityFilter !== 'all') && (
                  <button
                    className="btn h-10 sm:h-11 px-4 sm:px-6 bg-blue-600 text-white border-none hover:bg-blue-700 font-medium text-sm sm:text-base"
                    onClick={() => {
                      setSearchTerm('');
                      setAvailabilityFilter('all');
                    }}
                  >
                    {t('dashboard.clearSearch')}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <SpacesGrid spaces={filteredSpaces} availabilityData={availabilityData} />
          )}

          {/* Professional Pagination */}
          {pagination && pagination.total > 10 && (() => {
            const pagesToShow = Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
              .filter(
                (p) =>
                  p === 1 ||
                  p === pagination.totalPages ||
                  (p >= page - 1 && p <= page + 1),
              );
            
            const paginationItems: (number | 'ellipsis')[] = [];
            pagesToShow.forEach((p, idx) => {
              if (idx > 0 && pagesToShow[idx - 1] !== p - 1) {
                paginationItems.push('ellipsis');
              }
              paginationItems.push(p);
            });

            return (
              <div className="flex flex-col items-center gap-3 mt-6 sm:mt-8">
                <div className="join bg-white shadow-sm border border-gray-200 rounded-lg overflow-hidden">
                  <button
                    className="join-item btn h-9 sm:h-10 px-3 sm:px-4 border-none bg-white text-gray-700 hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400 font-medium text-sm sm:text-base"
                    disabled={page === 1}
                    onClick={() => setPage(page - 1)}
                  >
                    « {t('common.previous')}
                  </button>
                  {paginationItems.map((item, idx) => {
                    if (item === 'ellipsis') {
                      return (
                        <button
                          key={`ellipsis-${idx}`}
                          className="join-item btn h-9 sm:h-10 px-2 sm:px-4 btn-disabled border-none font-medium text-sm sm:text-base"
                          disabled
                        >
                          ...
                        </button>
                      );
                    }
                    return (
                      <button
                        key={item}
                        className={`join-item btn h-9 sm:h-10 px-3 sm:px-4 border-none font-medium text-sm sm:text-base ${
                          item === page
                            ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700'
                            : 'bg-white text-gray-700 hover:bg-gray-50'
                        }`}
                        onClick={() => setPage(item)}
                      >
                        {item}
                      </button>
                    );
                  })}
                  <button
                    className="join-item btn h-9 sm:h-10 px-3 sm:px-4 border-none bg-white text-gray-700 hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400 font-medium text-sm sm:text-base"
                    disabled={page === pagination.totalPages}
                    onClick={() => setPage(page + 1)}
                  >
                    {t('common.next')} »
                  </button>
                </div>
                <p className="text-sm text-gray-600">
                  {t('dashboard.showing')} {filteredSpaces.length} {t('common.of')} {pagination.total} {t('dashboard.spaces')}
                </p>
              </div>
            );
          })()}
        </>
      )}
    </div>
  );
};

export default Dashboard;
