import { useState } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useGetReservations } from '../hooks/useGetReservations';
import { useDeleteReservation } from '../hooks/useDeleteReservation';
import { Loader } from '../../../shared/components/ui/Loader';
import { FetchingError } from '../../../shared/components/ui/FetchingError';
import EditReservationModal from '../components/EditReservationModal';
import { format, isPast, isToday, isFuture } from 'date-fns';
import {
  Calendar,
  Clock,
  Mail,
  MapPin,
  Trash2,
  CheckCircle2,
  CalendarCheck,
  Eye,
  User,
  Search,
  Filter,
  ChevronDown,
} from 'lucide-react';
import type { Reservation } from '../../../shared/utils/interfaces/Reservations';

const Reservations = () => {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);
  const [editingReservation, setEditingReservation] =
    useState<Reservation | null>(null);
  const { reservations, isLoading, isError, error, pagination } =
    useGetReservations(page, 10, searchTerm.trim() || undefined, statusFilter !== 'all' ? statusFilter : undefined);
  const deleteMutation = useDeleteReservation();

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setPage(1);
  };

  const handleStatusChange = (status: string) => {
    setStatusFilter(status);
    setPage(1);
    setIsStatusDropdownOpen(false);
  };

  const handleDelete = (id: number) => {
    if (confirm(t('common.cancelReservation'))) {
      deleteMutation.mutate(id);
    }
  };

  const handleEdit = (reservation: Reservation) => {
    setEditingReservation(reservation);
  };

  const handleCloseEdit = () => {
    setEditingReservation(null);
  };

  const getReservationStatus = (startTime: string, endTime: string) => {
    const start = new Date(startTime);
    const end = new Date(endTime);

    if (isPast(end)) {
      return {
        label: t('reservations.completed'),
        badge: 'bg-gray-100 text-gray-700 border-gray-200',
        icon: CheckCircle2,
      };
    }
    if (isPast(start) && isFuture(end)) {
      return { label: t('reservations.active'), badge: 'bg-blue-100 text-blue-700 border-blue-200', icon: CalendarCheck };
    }
    if (isToday(start)) {
      return { label: t('reservations.today'), badge: 'bg-yellow-100 text-yellow-700 border-yellow-200', icon: Clock };
    }
    return { label: t('reservations.confirmed'), badge: 'bg-green-100 text-green-700 border-green-200', icon: Calendar };
  };

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      {/* Professional Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-purple-600 to-blue-600 p-2 rounded-lg">
              <Calendar className="text-white" size={28} />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-2 text-gray-900">
                {t('reservations.title')}
              </h1>
              <p className="text-sm sm:text-base lg:text-lg text-gray-600">
                {t('reservations.subtitle')}
              </p>
            </div>
          </div>
          <Link
            to="/"
            className="btn h-11 px-6 bg-gradient-to-r from-purple-600 to-blue-600 text-white border-none hover:from-purple-700 hover:to-blue-700 shadow-md font-medium flex items-center justify-center gap-2"
          >
            <span className="text-lg">+</span>
            <span>{t('reservations.newReservation')}</span>
          </Link>
        </div>
      </div>

      {/* Search and Filters Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 sm:p-4">
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
          {/* Search Input */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 flex-shrink-0" size={18} />
            <input
              type="text"
              placeholder={t('reservations.searchPlaceholder')}
              className="input input-bordered w-full pl-9 sm:pl-12 h-10 sm:h-11 border-gray-300 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-opacity-20 text-sm sm:text-base"
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
            />
          </div>

          {/* Status Filter Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsStatusDropdownOpen(!isStatusDropdownOpen)}
              className="btn h-10 sm:h-11 px-4 sm:px-6 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium flex items-center gap-2 text-sm sm:text-base"
            >
              <Filter size={16} className="flex-shrink-0" />
              <span>
                {statusFilter === 'all'
                  ? t('reservations.allStatuses')
                  : statusFilter === 'active'
                    ? t('reservations.active')
                    : statusFilter === 'upcoming'
                      ? t('reservations.upcoming')
                      : statusFilter === 'completed'
                        ? t('reservations.completed')
                        : statusFilter === 'today'
                          ? t('reservations.today')
                          : t('reservations.allStatuses')}
              </span>
              <ChevronDown size={16} className="flex-shrink-0" />
            </button>

            {isStatusDropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setIsStatusDropdownOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-20">
                  <button
                    onClick={() => handleStatusChange('all')}
                    className={`w-full text-left px-4 py-2 flex items-center gap-3 hover:bg-gray-50 transition-colors ${
                      statusFilter === 'all'
                        ? 'bg-purple-50 text-purple-700 font-semibold'
                        : 'text-gray-700'
                    }`}
                  >
                    {statusFilter === 'all' && (
                      <span className="text-purple-600">✓</span>
                    )}
                    <span>{t('reservations.allStatuses')}</span>
                  </button>
                  <button
                    onClick={() => handleStatusChange('active')}
                    className={`w-full text-left px-4 py-2 flex items-center gap-3 hover:bg-gray-50 transition-colors ${
                      statusFilter === 'active'
                        ? 'bg-purple-50 text-purple-700 font-semibold'
                        : 'text-gray-700'
                    }`}
                  >
                    {statusFilter === 'active' && (
                      <span className="text-purple-600">✓</span>
                    )}
                    <span>{t('reservations.active')}</span>
                  </button>
                  <button
                    onClick={() => handleStatusChange('upcoming')}
                    className={`w-full text-left px-4 py-2 flex items-center gap-3 hover:bg-gray-50 transition-colors ${
                      statusFilter === 'upcoming'
                        ? 'bg-purple-50 text-purple-700 font-semibold'
                        : 'text-gray-700'
                    }`}
                  >
                    {statusFilter === 'upcoming' && (
                      <span className="text-purple-600">✓</span>
                    )}
                    <span>{t('reservations.upcoming')}</span>
                  </button>
                  <button
                    onClick={() => handleStatusChange('today')}
                    className={`w-full text-left px-4 py-2 flex items-center gap-3 hover:bg-gray-50 transition-colors ${
                      statusFilter === 'today'
                        ? 'bg-purple-50 text-purple-700 font-semibold'
                        : 'text-gray-700'
                    }`}
                  >
                    {statusFilter === 'today' && (
                      <span className="text-purple-600">✓</span>
                    )}
                    <span>{t('reservations.today')}</span>
                  </button>
                  <button
                    onClick={() => handleStatusChange('completed')}
                    className={`w-full text-left px-4 py-2 flex items-center gap-3 hover:bg-gray-50 transition-colors ${
                      statusFilter === 'completed'
                        ? 'bg-purple-50 text-purple-700 font-semibold'
                        : 'text-gray-700'
                    }`}
                  >
                    {statusFilter === 'completed' && (
                      <span className="text-purple-600">✓</span>
                    )}
                    <span>{t('reservations.completed')}</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Results Count */}
      {!isLoading && !isError && reservations.length > 0 && (
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2 text-sm sm:text-base text-gray-700 font-semibold">
            <Calendar size={20} className="text-purple-600" />
            <span>
              {t('reservations.myReservations')} <span className="text-purple-600">({reservations.length})</span>
            </span>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center items-center py-20">
          <Loader />
        </div>
      ) : isError ? (
        <FetchingError
          message={error?.message || t('common.failedToLoad') + ' ' + t('reservations.reservations')}
          onRetry={() => window.location.reload()}
        />
      ) : (
        <>
          {reservations.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="card-body items-center text-center py-12 sm:py-16 px-4">
                <div className="text-4xl sm:text-5xl mb-4">📅</div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2 text-gray-900">
                  {searchTerm || statusFilter !== 'all'
                    ? t('dashboard.noSpacesFound')
                    : t('reservations.noReservations')}
                </h3>
                <p className="text-sm sm:text-base text-gray-600 mb-6">
                  {searchTerm || statusFilter !== 'all'
                    ? t('dashboard.tryAdjusting')
                    : t('reservations.createFirst')}
                </p>
                {searchTerm || statusFilter !== 'all' ? (
                  <button
                    className="btn h-10 sm:h-11 px-4 sm:px-6 bg-blue-600 text-white border-none hover:bg-blue-700 font-medium text-sm sm:text-base"
                    onClick={() => {
                      setSearchTerm('');
                      setStatusFilter('all');
                    }}
                  >
                    {t('dashboard.clearSearch')}
                  </button>
                ) : (
                  <a href="/" className="btn h-10 sm:h-11 px-4 sm:px-6 bg-blue-600 text-white border-none hover:bg-blue-700 font-medium text-sm sm:text-base">
                    {t('reservations.browseSpaces')}
                  </a>
                )}
              </div>
            </div>
          ) : (
            <div className="grid gap-3 sm:gap-4">
              {reservations.map((reservation, index) => {
                const status = getReservationStatus(
                  reservation.startTime,
                  reservation.endTime,
                );
                const StatusIcon = status.icon;
                return (
                  <div
                    key={reservation.id}
                    className="bg-white rounded-xl shadow-md border border-gray-200 hover:shadow-lg transition-all duration-300 animate-fade-in"
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    <div className="p-5 sm:p-6">
                      <div className="flex flex-col gap-4">
                        {/* Header with title and status */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">
                              {reservation.space?.name || 'Unknown Space'}
                            </h2>
                            <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
                              <Calendar size={16} className="text-purple-600 flex-shrink-0" />
                              <span className="font-medium">
                                {format(new Date(reservation.reservationDate), 'EEEE, d \'de\' MMMM')}
                              </span>
                            </div>
                          </div>
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${status.badge}`}>
                            <StatusIcon size={14} className="flex-shrink-0" />
                            {status.label}
                          </span>
                        </div>

                        {/* Details with icons */}
                        <div className="space-y-2">
                          <div className="flex items-center gap-3 text-sm text-gray-700">
                            <Clock size={18} className="text-purple-600 flex-shrink-0" />
                            <span className="font-medium">
                              {format(new Date(reservation.startTime), 'HH:mm')} -{' '}
                              {format(new Date(reservation.endTime), 'HH:mm')}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 text-sm text-gray-700">
                            <User size={18} className="text-purple-600 flex-shrink-0" />
                            <span className="font-medium">{reservation.clientEmail.split('@')[0]}</span>
                          </div>
                          <div className="flex items-center gap-3 text-sm text-gray-700">
                            <Mail size={18} className="text-purple-600 flex-shrink-0" />
                            <span className="font-medium">{reservation.clientEmail}</span>
                          </div>
                          {reservation.space?.place && (
                            <div className="flex items-center gap-3 text-sm text-gray-700">
                              <MapPin size={18} className="text-purple-600 flex-shrink-0" />
                              <span className="font-medium">{reservation.space.place.name}</span>
                            </div>
                          )}
                        </div>

                        {/* Action buttons */}
                        <div className="flex gap-2 pt-4 border-t border-gray-100">
                          <button
                            className="btn flex-1 h-10 sm:h-11 bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 font-medium flex items-center justify-center gap-2 text-sm"
                            onClick={() => handleEdit(reservation)}
                          >
                            <Eye size={16} className="flex-shrink-0" />
                            <span>{t('reservations.viewDetails')}</span>
                          </button>
                          <button
                            className="btn flex-1 h-10 sm:h-11 bg-red-600 text-white border-none hover:bg-red-700 font-medium flex items-center justify-center gap-2 text-sm"
                            onClick={() => handleDelete(reservation.id)}
                            disabled={deleteMutation.isPending}
                          >
                            <Trash2 size={16} className="flex-shrink-0" />
                            <span>{t('reservations.delete')}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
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
                  {t('reservations.showing')} {reservations.length} {t('common.of')} {pagination.total} {t('reservations.reservations')}
                </p>
              </div>
            );
          })()}
        </>
      )}

      {editingReservation && (
        <EditReservationModal
          reservation={editingReservation}
          isOpen={!!editingReservation}
          onClose={handleCloseEdit}
        />
      )}
    </div>
  );
};

export default Reservations;
