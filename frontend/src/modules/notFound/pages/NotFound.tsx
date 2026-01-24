import { Link } from 'react-router';
import { Home, AlertCircle } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6 animate-fade-in">
      <div className="bg-blue-100 p-6 rounded-full">
        <AlertCircle size={64} className="text-blue-600" />
      </div>
      <div className="text-6xl font-bold text-gray-900">404</div>
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-semibold text-gray-900">Page not found</h1>
      </div>
      <p className="text-lg text-gray-600 text-center max-w-md">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link to="/" className="btn bg-blue-600 text-white border-none hover:bg-blue-700 shadow-sm font-semibold">
        <Home size={20} />
        Go Home
      </Link>
    </div>
  );
};

export default NotFound;
