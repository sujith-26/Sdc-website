import { motion } from 'framer-motion';

export default function EmptyState({ icon = '📭', title, action, onAction }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="text-center py-24"
    >
      <span className="text-6xl block mb-4">{icon}</span>
      <p className="text-gray-500 dark:text-gray-400 text-lg">{title}</p>
      {action && onAction && (
        <button
          onClick={onAction}
          className="mt-4 text-accent text-sm font-medium hover:underline"
        >
          {action}
        </button>
      )}
    </motion.div>
  );
}
