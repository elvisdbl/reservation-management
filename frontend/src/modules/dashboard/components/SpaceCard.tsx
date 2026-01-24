import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Users, MapPin, Clock, ArrowRight } from 'lucide-react';
import type { Space } from '../../../shared/utils/interfaces/Spaces';

interface SpaceCardProps {
  space: Space;
  isAvailable?: boolean;
}

const SpaceCard = ({ space, isAvailable = true }: SpaceCardProps) => {
  const { t } = useTranslation();
  
  const getSpaceType = () => {
    const name = space.name?.toLowerCase() || '';
    if (name.includes('sala') || name.includes('meeting')) return t('dashboard.meetingRoom');
    if (name.includes('oficina') || name.includes('office')) return t('dashboard.privateOffice');
    return t('dashboard.sharedArea');
  };

  const spaceType = getSpaceType();

  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-200 hover:shadow-lg transition-all duration-300 overflow-hidden h-full flex flex-col group">
      {/* Top gradient bar */}
      <div className="h-1 bg-gradient-to-r from-purple-600 via-blue-600 to-purple-600"></div>
      
      <div className="p-6 flex flex-col flex-1">
        {/* Header with badges */}
        <div className="mb-4 relative">
          <div className="flex items-start justify-between gap-2 mb-2">
            <h2 className="text-xl font-bold text-gray-900 flex-1">
              {space.name}
            </h2>
            <span className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
              isAvailable 
                ? 'bg-green-100 text-green-700 border border-green-200' 
                : 'bg-red-100 text-red-700 border border-red-200'
            }`}>
              {isAvailable ? t('dashboard.available') : t('dashboard.occupied')}
            </span>
          </div>
          
          {/* Space type badge */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-semibold mb-3 border border-purple-200">
            {spaceType}
          </div>
          
          {space.place && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <MapPin size={16} className="text-purple-600 flex-shrink-0" />
              <span className="font-medium">{space.place.name}</span>
            </div>
          )}
        </div>

        {space.reference && (
          <div className="mb-4 text-xs text-gray-500 font-medium">
            {space.reference}
          </div>
        )}

        {/* Info badges */}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <div className="flex items-center gap-2 bg-purple-50 px-3 py-2 rounded-lg border border-purple-100">
            <Users size={16} className="text-purple-600 flex-shrink-0" />
            <span className="font-semibold text-purple-700 text-sm">
              {space.capacity}
            </span>
            <span className="text-gray-600 text-xs">{t('dashboard.people')}</span>
          </div>
          {space.workingHoursStart && space.workingHoursEnd && (
            <div className="flex items-center gap-2 bg-gray-50 px-3 py-2 rounded-lg border border-gray-100">
              <Clock size={16} className="text-purple-600 flex-shrink-0" />
              <span className="text-xs text-gray-700 font-medium">
                {space.workingHoursStart.slice(0, 5)} -{' '}
                {space.workingHoursEnd.slice(0, 5)}
              </span>
            </div>
          )}
        </div>

        {space.description && (
          <p className="text-sm text-gray-600 line-clamp-2 mb-4 leading-relaxed flex-1">
            {space.description}
          </p>
        )}

        {/* Action buttons */}
        <div className="pt-4 border-t border-gray-100 mt-auto flex gap-2">
          <Link
            to={`/spaces/${space.id}`}
            className="btn flex-1 h-11 bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 shadow-sm font-medium flex items-center justify-center gap-2"
          >
            <span>{t('dashboard.viewDetails')}</span>
            <ArrowRight size={16} className="flex-shrink-0" />
          </Link>
          <Link
            to={`/spaces/${space.id}`}
            className="btn flex-1 h-11 bg-gradient-to-r from-purple-600 to-blue-600 text-white border-none hover:from-purple-700 hover:to-blue-700 shadow-md font-medium flex items-center justify-center gap-2 transition-all"
          >
            <span>{t('dashboard.reserve')}</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SpaceCard;
