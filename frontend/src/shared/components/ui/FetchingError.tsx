import { useTranslation } from 'react-i18next';
import { AlertCircle, RefreshCw, WifiOff } from 'lucide-react';

interface FetchingErrorProps {
  message?: string;
  onRetry?: () => void;
}

export const FetchingError = ({ message, onRetry }: FetchingErrorProps) => {
  const { t } = useTranslation();
  
  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden animate-fade-in">
      <div className="bg-gradient-to-r from-red-50 via-orange-50 to-red-50 px-6 py-4 border-b border-red-100">
        <div className="flex items-center gap-3">
          <div className="bg-red-100 p-2 rounded-lg">
            <AlertCircle size={24} className="text-red-600" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">
            {t('common.error')}
          </h3>
        </div>
      </div>
      
      <div className="p-8 sm:p-12">
        <div className="flex flex-col items-center text-center">
          <div className="relative mb-6">
            <div className="absolute inset-0 bg-red-100 rounded-full blur-2xl opacity-50"></div>
            <div className="relative bg-gradient-to-br from-red-100 to-orange-100 p-6 rounded-full">
              <WifiOff size={64} className="text-red-600" />
            </div>
          </div>
          
          <h4 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3">
            {t('common.connectionError')}
          </h4>
          
          <p className="text-gray-600 mb-2 max-w-md text-sm sm:text-base leading-relaxed">
            {message || t('common.failedToLoad')}
          </p>
          
          <p className="text-gray-500 text-xs sm:text-sm mb-8 max-w-md">
            {t('common.checkConnection')}
          </p>
          
          {onRetry && (
            <button
              className="btn h-11 sm:h-12 px-6 sm:px-8 bg-gradient-to-r from-blue-600 to-purple-600 text-white border-none hover:from-blue-700 hover:to-purple-700 shadow-md hover:shadow-lg font-semibold transition-all duration-200 flex items-center gap-2 text-sm sm:text-base"
              onClick={onRetry}
            >
              <RefreshCw size={18} className="flex-shrink-0" />
              <span>{t('common.retry')}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
