import { useTranslation } from 'react-i18next';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface FetchingErrorProps {
  message?: string;
  onRetry?: () => void;
}

export const FetchingError = ({ message, onRetry }: FetchingErrorProps) => {
  const { t } = useTranslation();
  
  return (
    <div className="bg-white rounded-lg shadow-sm border border-red-200">
      <div className="card-body items-center text-center py-12">
        <div className="bg-red-100 p-4 rounded-full mb-4">
          <AlertCircle size={48} className="text-red-600" />
        </div>
        <h3 className="text-xl font-semibold mb-2 text-gray-900 flex items-center gap-2">
          {t('common.error')}
        </h3>
        <p className="text-gray-600 mb-6 max-w-md">
          {message || t('common.failedToLoad')}
        </p>
        {onRetry && (
          <button
            className="btn bg-blue-600 text-white border-none hover:bg-blue-700 shadow-sm font-semibold"
            onClick={onRetry}
          >
            <RefreshCw size={20} />
            {t('common.retry')}
          </button>
        )}
      </div>
    </div>
  );
};
