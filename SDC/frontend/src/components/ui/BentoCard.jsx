import { motion } from 'framer-motion';

const ease = [0.25, 0.46, 0.45, 0.94];

export default function BentoCard({ children, className = '', span = '', delay = 0, hover = true, glass = false }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay, ease }}
      whileHover={hover ? { y: -6, scale: 1.015, transition: { duration: 0.3 } } : undefined}
      className={`
        relative group rounded-3xl overflow-hidden transition-all duration-300
        ${glass
          ? 'bg-white/60 dark:bg-white/5 backdrop-blur-xl border border-white/30 dark:border-white/10 shadow-lg shadow-black/5 dark:shadow-black/20'
          : 'bg-white dark:bg-dark-800 border border-gray-100 dark:border-dark-700 shadow-sm hover:shadow-xl hover:shadow-accent/5 dark:hover:shadow-black/30'
        }
        ${span}
        ${className}
      `}
    >
      {/* Subtle gradient glow on hover */}
      <div className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none bg-gradient-to-br from-accent/5 via-transparent to-purple-500/5" />
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}
