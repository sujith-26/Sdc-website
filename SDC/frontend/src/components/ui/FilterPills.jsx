import { motion } from 'framer-motion';

export default function FilterPills({ items, active, onChange, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={`flex flex-wrap gap-2 ${className}`}
    >
      {items.map(({ key, label, count, icon }) => {
        const isActive = active === key;
        return (
          <button
            key={key}
            onClick={() => onChange(key)}
            className={`px-5 py-2.5 rounded-2xl text-sm font-medium transition-all duration-300 ${
              isActive
                ? 'bg-accent text-white shadow-lg shadow-accent/25 scale-105'
                : 'bg-white dark:bg-dark-800 text-gray-600 dark:text-gray-300 border border-gray-100 dark:border-dark-700 hover:border-accent/30 hover:text-accent dark:hover:text-accent-light'
            }`}
          >
            {icon && <span className="mr-1">{icon}</span>}
            {label}
            {count != null && (
              <span className={`ml-1.5 text-xs ${isActive ? 'text-white/70' : 'text-gray-400'}`}>
                {count}
              </span>
            )}
          </button>
        );
      })}
    </motion.div>
  );
}
