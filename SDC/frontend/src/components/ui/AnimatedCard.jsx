import { motion } from 'framer-motion';
import { useRef } from 'react';

export default function AnimatedCard({ children, className = '', delay = 0, hover = true }) {
  const ref = useRef(null);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.5, delay, ease: 'easeOut' }}
      whileHover={hover ? { y: -6, transition: { duration: 0.25 } } : undefined}
      className={className}
    >
      {children}
    </motion.div>
  );
}
