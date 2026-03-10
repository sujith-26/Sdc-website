import { motion } from 'framer-motion';

export default function AnimatedSectionTitle({
  badge,
  title,
  subtitle,
  align = 'center',
  light = false,
}) {
  const alignClass = align === 'left' ? 'text-left' : 'text-center';

  return (
    <div className={`${alignClass} mb-14`}>
      {badge && (
        <motion.span
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className={`inline-block text-xs font-bold tracking-[0.2em] uppercase mb-4 px-4 py-1.5 rounded-full ${
            light
              ? 'bg-white/10 text-white/70'
              : 'bg-accent/10 text-accent dark:text-accent-light'
          }`}
        >
          {badge}
        </motion.span>
      )}
      <motion.h2
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className={`text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight ${
          light ? 'text-white' : 'text-gray-900 dark:text-white'
        }`}
      >
        {title}
      </motion.h2>
      {subtitle && (
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className={`mt-4 text-lg leading-relaxed ${
            align === 'left' ? 'max-w-xl' : 'max-w-2xl mx-auto'
          } ${light ? 'text-white/60' : 'text-gray-500 dark:text-gray-400'}`}
        >
          {subtitle}
        </motion.p>
      )}
    </div>
  );
}
