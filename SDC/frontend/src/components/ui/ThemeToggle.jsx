import { useTheme } from '../../hooks/useTheme';
import { motion } from 'framer-motion';
import { FaSun, FaMoon } from 'react-icons/fa';

export default function ThemeToggle({ className = '' }) {
  const { dark, toggle } = useTheme();

  return (
    <motion.button
      onClick={toggle}
      whileTap={{ scale: 0.85, rotate: 180 }}
      className={`p-2 rounded-full transition-colors ${
        dark
          ? 'text-yellow-300 hover:bg-dark-600'
          : 'text-gray-500 hover:bg-gray-100'
      } ${className}`}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {dark ? <FaSun size={18} /> : <FaMoon size={18} />}
    </motion.button>
  );
}
