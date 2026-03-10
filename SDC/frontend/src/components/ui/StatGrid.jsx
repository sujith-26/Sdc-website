import { motion } from 'framer-motion';

export default function StatGrid({ items, columns = 'auto', className = '' }) {
  const colClass =
    columns === 'auto'
      ? items.length <= 3
        ? `grid-cols-${items.length} max-w-lg mx-auto`
        : 'grid-cols-2 md:grid-cols-4'
      : `grid-cols-${columns}`;

  return (
    <div className={`grid gap-4 mb-12 ${colClass} ${className}`}>
      {items.map((s, idx) => (
        <motion.div
          key={s.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 + idx * 0.08, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="bg-white dark:bg-dark-800 rounded-2xl p-5 border border-gray-100 dark:border-dark-700 text-center shadow-sm hover:shadow-md transition-shadow duration-300"
        >
          <div
            className={`w-10 h-10 mx-auto rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center shadow-lg mb-3`}
          >
            {s.icon && <s.icon className="text-white" size={16} />}
            {s.emoji && <span className="text-lg">{s.emoji}</span>}
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{s.value}</p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{s.label}</p>
        </motion.div>
      ))}
    </div>
  );
}
