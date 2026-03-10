import { FaExclamationTriangle } from 'react-icons/fa';

export default function ErrorAlert({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 px-4">
      <div className="w-16 h-16 rounded-2xl bg-red-500/10 dark:bg-red-500/15 flex items-center justify-center mb-5">
        <FaExclamationTriangle className="text-red-500 dark:text-red-400" size={24} />
      </div>
      <p className="text-gray-600 dark:text-gray-400 text-center mb-5 max-w-sm">
        {message || 'Something went wrong. Please try again.'}
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="px-6 py-2.5 bg-accent text-white rounded-2xl hover:bg-accent-dark transition-colors text-sm font-medium shadow-lg shadow-accent/25"
        >
          Try Again
        </button>
      )}
    </div>
  );
}
