import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useState, useRef } from 'react';

export default function MotionButton({ children, to, onClick, variant = 'primary', size = 'md', className = '', disabled = false, type = 'button' }) {
  const [ripple, setRipple] = useState(null);
  const btnRef = useRef(null);

  const sizes = {
    sm: 'px-4 py-2 text-sm rounded-xl',
    md: 'px-7 py-3 text-sm rounded-2xl',
    lg: 'px-9 py-4 text-base rounded-2xl',
  };

  const variants = {
    primary: 'bg-accent text-white hover:bg-accent-dark shadow-lg shadow-accent/25 hover:shadow-accent/40',
    secondary: 'bg-dark-800 dark:bg-white text-white dark:text-dark-900 hover:bg-dark-700 dark:hover:bg-gray-100 shadow-lg',
    outline: 'border-2 border-accent text-accent hover:bg-accent hover:text-white dark:border-accent-light dark:text-accent-light',
    ghost: 'text-accent hover:bg-accent/10 dark:text-accent-light dark:hover:bg-accent/10',
    glass: 'bg-white/10 backdrop-blur-md text-white border border-white/20 hover:bg-white/20',
  };

  const handleRipple = (e) => {
    const rect = btnRef.current.getBoundingClientRect();
    setRipple({ x: e.clientX - rect.left, y: e.clientY - rect.top, key: Date.now() });
    setTimeout(() => setRipple(null), 600);
  };

  const Wrapper = to ? Link : 'button';
  const props = to ? { to } : { onClick, type, disabled };

  return (
    <motion.div
      whileHover={{ scale: disabled ? 1 : 1.03 }}
      whileTap={{ scale: disabled ? 1 : 0.97 }}
      className="inline-block"
    >
      <Wrapper
        ref={btnRef}
        {...props}
        onClick={(e) => { handleRipple(e); onClick?.(e); }}
        className={`
          relative inline-flex items-center justify-center gap-2 font-semibold overflow-hidden transition-all duration-300
          ${sizes[size]} ${variants[variant]}
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          ${className}
        `}
      >
        {ripple && (
          <span
            key={ripple.key}
            className="absolute rounded-full bg-white/30 animate-ping"
            style={{ left: ripple.x - 10, top: ripple.y - 10, width: 20, height: 20 }}
          />
        )}
        <span className="relative z-10 flex items-center gap-2">{children}</span>
      </Wrapper>
    </motion.div>
  );
}
