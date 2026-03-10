import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { HiSearch, HiX } from 'react-icons/hi';
import { FaCalendarAlt, FaBlog, FaBook, FaImages, FaUsers, FaBullhorn } from 'react-icons/fa';
import api from '../../api/axios';

const SECTION_CONFIG = {
  events: { icon: FaCalendarAlt, label: 'Events', color: 'text-indigo-400', path: (id) => `/events/${id}` },
  blog: { icon: FaBlog, label: 'Blog', color: 'text-cyan-400', path: (id) => `/blog/${id}` },
  resources: { icon: FaBook, label: 'Resources', color: 'text-amber-400', path: () => '/resources' },
  gallery: { icon: FaImages, label: 'Gallery', color: 'text-purple-400', path: () => '/gallery' },
  team: { icon: FaUsers, label: 'Team', color: 'text-green-400', path: () => '/team' },
  announcements: { icon: FaBullhorn, label: 'Announcements', color: 'text-red-400', path: () => '/' },
};

export default function SearchModal({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const debounceRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
      setQuery('');
      setResults(null);
    }
  }, [isOpen]);

  // Keyboard shortcut: Ctrl+K or Cmd+K
  useEffect(() => {
    const handleKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else onClose(); // toggle handled by parent
      }
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const search = useCallback(async (q) => {
    if (q.trim().length < 2) { setResults(null); return; }
    setLoading(true);
    try {
      const res = await api.get(`/search?q=${encodeURIComponent(q.trim())}`);
      setResults(res.data.data);
    } catch {
      setResults(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleInput = (e) => {
    const val = e.target.value;
    setQuery(val);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(val), 300);
  };

  const handleSelect = (section, item) => {
    const cfg = SECTION_CONFIG[section];
    if (cfg) navigate(cfg.path(item._id));
    onClose();
  };

  const hasResults = results && Object.values(results).some((arr) => arr.length > 0);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-sm flex items-start justify-center pt-[10vh]"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className="bg-white dark:bg-dark-800 rounded-2xl border border-gray-200 dark:border-dark-700 shadow-2xl w-full max-w-2xl mx-4 overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Search input */}
          <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100 dark:border-dark-700">
            <HiSearch className="text-gray-400 w-5 h-5 shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={handleInput}
              placeholder="Search events, blog, resources, team..."
              className="flex-1 bg-transparent border-none outline-none text-gray-800 dark:text-gray-200 placeholder:text-gray-400 text-sm"
            />
            <kbd className="hidden sm:inline text-[10px] text-gray-400 border border-gray-200 dark:border-dark-600 rounded px-1.5 py-0.5">ESC</kbd>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
              <HiX className="w-5 h-5" />
            </button>
          </div>

          {/* Results */}
          <div className="max-h-[60vh] overflow-y-auto p-2">
            {loading && (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-accent" />
              </div>
            )}

            {!loading && query.length >= 2 && !hasResults && (
              <p className="text-center text-sm text-gray-400 py-8">No results found for &ldquo;{query}&rdquo;</p>
            )}

            {!loading && hasResults && Object.entries(results).map(([section, items]) => {
              if (items.length === 0) return null;
              const cfg = SECTION_CONFIG[section];
              if (!cfg) return null;
              const Icon = cfg.icon;
              return (
                <div key={section} className="mb-2">
                  <p className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                    {cfg.label}
                  </p>
                  {items.map((item) => (
                    <button
                      key={item._id}
                      onClick={() => handleSelect(section, item)}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors"
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${cfg.color}`} />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">
                          {item.title || item.name}
                        </p>
                        {(item.description || item.caption || item.role) && (
                          <p className="text-xs text-gray-400 truncate mt-0.5">
                            {(item.description || item.caption || item.role)?.slice(0, 80)}
                          </p>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              );
            })}

            {!loading && !query && (
              <p className="text-center text-sm text-gray-400 py-8">
                Start typing to search across the site...
              </p>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
