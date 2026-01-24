import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import SpaceCard from '../components/SpaceCard';
import { useGetSpaces } from '../hooks/useGetSpaces';
import { useSpacesAvailability } from '../hooks/useSpacesAvailability';
import { Loader } from '../../../shared/components/ui/Loader';
import { FetchingError } from '../../../shared/components/ui/FetchingError';
import { Search, Building2 } from 'lucide-react';
import type { Space } from '../../../shared/utils/interfaces/Spaces';

const SpacesGrid = ({ spaces }: { spaces: Space[] }) => {
  const { data: availabilityData } = useSpacesAvailability({
    spaces,
    enabled: spaces.length > 0,
  });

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
  const { spaces, isLoading, isError, error, pagination } = useGetSpaces(page, 12);

  const filteredSpaces = searchTerm
    ? spaces.filter((space) => {
        const term = searchTerm.toLowerCase();
        return (
          space.name.toLowerCase().includes(term) ||
          space.place?.name.toLowerCase().includes(term) ||
          space.description?.toLowerCase().includes(term) ||
          space.reference?.toLowerCase().includes(term)
        );
      })
    : spaces;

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

      {/* Search Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 sm:p-4">
        <div className="flex gap-2 sm:gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 flex-shrink-0" size={18} />
            <input
              type="text"
              placeholder={t('dashboard.searchPlaceholder')}
              className="input input-bordered w-full pl-9 sm:pl-12 h-10 sm:h-11 border-gray-300 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-opacity-20 text-sm sm:text-base"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Results Count */}
      {!isLoading && !isError && (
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
                  {searchTerm ? t('dashboard.noSpacesFound') : t('dashboard.noSpacesAvailable')}
                </h3>
                <p className="text-sm sm:text-base text-gray-600 mb-4">
                  {searchTerm
                    ? t('dashboard.tryAdjusting')
                    : t('dashboard.checkBackLater')}
                </p>
                {searchTerm && (
                  <button
                    className="btn h-10 sm:h-11 px-4 sm:px-6 bg-blue-600 text-white border-none hover:bg-blue-700 font-medium text-sm sm:text-base"
                    onClick={() => setSearchTerm('')}
                  >
                    {t('dashboard.clearSearch')}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <SpacesGrid spaces={filteredSpaces} />
          )}

          {/* Professional Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="flex justify-center mt-6 sm:mt-8 overflow-x-auto">
              <div className="join bg-white shadow-sm border border-gray-200 rounded-lg overflow-hidden">
                <button
                  className="join-item btn h-9 sm:h-10 px-3 sm:px-4 border-none bg-white text-gray-700 hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400 font-medium text-sm sm:text-base"
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                >
                  «
                </button>
                {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
                  .filter(
                    (p) =>
                      p === 1 ||
                      p === pagination.totalPages ||
                      (p >= page - 1 && p <= page + 1),
                  )
                  .map((p, idx, arr) => (
                    <div key={p} className="join">
                      {idx > 0 && arr[idx - 1] !== p - 1 && (
                        <button className="join-item btn h-9 sm:h-10 px-2 sm:px-4 btn-disabled border-none font-medium text-sm sm:text-base">...</button>
                      )}
                      <button
                        className={`join-item btn h-9 sm:h-10 px-3 sm:px-4 border-none font-medium text-sm sm:text-base ${
                          p === page
                            ? 'bg-blue-600 text-white hover:bg-blue-700'
                            : 'bg-white text-gray-700 hover:bg-gray-50'
                        }`}
                        onClick={() => setPage(p)}
                      >
                        {p}
                      </button>
                    </div>
                  ))}
                <button
                  className="join-item btn h-9 sm:h-10 px-3 sm:px-4 border-none bg-white text-gray-700 hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400 font-medium text-sm sm:text-base"
                  disabled={page === pagination.totalPages}
                  onClick={() => setPage(page + 1)}
                >
                  »
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Dashboard;
