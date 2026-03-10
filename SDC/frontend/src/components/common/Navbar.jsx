import { useState, useEffect, useCallback } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { HiMenu, HiX, HiSearch } from 'react-icons/hi';
import { motion, AnimatePresence } from 'framer-motion';
import ThemeToggle from '../ui/ThemeToggle';
import SearchModal from './SearchModal';

const navLinks = [
  { name: 'Home', path: '/' },
  { name: 'Events', path: '/events' },
  { name: 'Calendar', path: '/calendar' },
  { name: 'Timeline', path: '/timeline' },
  { name: 'Team', path: '/team' },
  { name: 'Gallery', path: '/gallery' },
  { name: 'Blog', path: '/blog' },
  { name: 'Resources', path: '/resources' },
  { name: 'Contact', path: '/contact' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const location = useLocation();

  useEffect(() => { setOpen(false); }, [location]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Ctrl+K / Cmd+K to open search
  useEffect(() => {
    const handleKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const toggleSearch = useCallback(() => setSearchOpen((v) => !v), []);

  const linkClass = ({ isActive }) =>
    `relative py-1 text-[13px] font-medium tracking-wide transition-colors duration-200 ${
      isActive
        ? 'text-accent dark:text-accent-light'
        : 'text-gray-600 dark:text-gray-300 hover:text-accent dark:hover:text-accent-light'
    }`;

  return (
    <>
    <motion.nav
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      aria-label="Main navigation"
      role="navigation"
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/80 dark:bg-dark-900/80 backdrop-blur-xl shadow-lg shadow-black/[0.03] dark:shadow-black/20 border-b border-transparent'
          : 'bg-white dark:bg-dark-900 border-b border-gray-100 dark:border-dark-700'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <span className="text-2xl font-extrabold bg-gradient-to-r from-accent to-purple-500 bg-clip-text text-transparent">
              SDC
            </span>
            <span className="hidden lg:inline text-sm text-gray-400 dark:text-gray-500 group-hover:text-gray-600 dark:group-hover:text-gray-300 transition-colors">
              Self Development Club
            </span>
          </Link>

          {/* Desktop links */}
          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <NavLink key={link.path} to={link.path} className={linkClass}>
                {({ isActive }) => (
                  <span className="px-3 py-2 rounded-xl hover:bg-gray-50 dark:hover:bg-dark-800 transition-colors">
                    {link.name}
                    {isActive && (
                      <motion.span
                        layoutId="navbar-indicator"
                        className="absolute bottom-0 left-3 right-3 h-0.5 bg-accent rounded-full"
                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      />
                    )}
                  </span>
                )}
              </NavLink>
            ))}
            <div className="w-px h-6 bg-gray-200 dark:bg-dark-600 mx-2" />
            <button
              onClick={toggleSearch}
              className="p-2 text-gray-500 dark:text-gray-400 hover:text-accent rounded-xl hover:bg-gray-50 dark:hover:bg-dark-800 transition-colors"
              aria-label="Search (Ctrl+K)"
              title="Search (Ctrl+K)"
            >
              <HiSearch size={18} />
            </button>
            <ThemeToggle />
          </div>

          {/* Mobile buttons */}
          <div className="flex lg:hidden items-center gap-1">
            <button
              onClick={toggleSearch}
              className="p-2 text-gray-500 dark:text-gray-400 hover:text-accent rounded-xl hover:bg-gray-50 dark:hover:bg-dark-800 transition-colors"
              aria-label="Search"
            >
              <HiSearch size={20} />
            </button>
            <ThemeToggle />
            <button
              onClick={() => setOpen(!open)}
              className="p-2 text-gray-600 dark:text-gray-300 hover:text-accent rounded-xl hover:bg-gray-50 dark:hover:bg-dark-800 transition-colors"
              aria-label="Toggle menu"
            >
              {open ? <HiX size={24} /> : <HiMenu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="lg:hidden overflow-hidden border-t border-gray-100 dark:border-dark-700 bg-white/95 dark:bg-dark-900/95 backdrop-blur-xl"
          >
            <div className="px-4 py-3 space-y-1">
              {navLinks.map((link, idx) => (
                <motion.div
                  key={link.path}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.03 }}
                >
                  <NavLink
                    to={link.path}
                    className={({ isActive }) =>
                      `block py-3 px-4 rounded-xl text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-accent/10 text-accent dark:text-accent-light'
                          : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-dark-700'
                      }`
                    }
                  >
                    {link.name}
                  </NavLink>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>

    <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
