import { motion } from 'framer-motion';

export default function GlassPanel({ children, className = '', animate = true, delay = 0 }) {
  const Comp = animate ? motion.div : 'div';
  const animProps = animate
    ? {
        initial: { opacity: 0, y: 20 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true },
        transition: { duration: 0.6, delay },
      }
    : {};

  return (
    <Comp
      {...animProps}
      className={`
        relative rounded-3xl overflow-hidden
        bg-white/70 dark:bg-white/[0.06] backdrop-blur-2xl
        border border-white/40 dark:border-white/10
        shadow-xl shadow-black/5 dark:shadow-black/30
        ${className}
      `}
    >
      {/* Subtle inner highlight */}
      <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-white/30 via-transparent to-transparent dark:from-white/5 pointer-events-none" />
      <div className="relative z-10">{children}</div>
    </Comp>
  );
}
