import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4 bg-white dark:bg-dark-900">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-md"
      >
        <h1 className="text-8xl font-extrabold bg-gradient-to-r from-accent to-purple-500 bg-clip-text text-transparent mb-4">404</h1>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Page Not Found</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-8">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
          <Link
            to="/"
            className="inline-block px-6 py-2.5 bg-accent text-white rounded-xl hover:bg-accent-dark transition-colors font-medium shadow-lg shadow-accent/25"
          >
            Go Home
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
}
