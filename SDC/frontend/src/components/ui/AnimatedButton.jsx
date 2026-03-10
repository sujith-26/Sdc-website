import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

export default function AnimatedButton({ children, to, onClick, variant = 'primary', className = '' }) {
  const base = 'relative inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl font-semibold text-sm overflow-hidden transition-colors';
  const variants = {
    primary: 'bg-accent text-white hover:bg-accent-dark',
    outline: 'border-2 border-white/30 text-white hover:bg-white/10',
    ghost: 'text-accent hover:bg-accent/10 dark:text-accent-light',
  };

  const Wrapper = to ? Link : 'button';
  const props = to ? { to } : { onClick, type: 'button' };

  return (
    <motion.div
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.97 }}
      className="inline-block"
    >
      <Wrapper {...props} className={`${base} ${variants[variant]} ${className}`}>
        {children}
      </Wrapper>
    </motion.div>
  );
}
