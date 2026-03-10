import { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import EventCard from '../components/events/EventCard';
import Loader from '../components/common/Loader';
import ErrorAlert from '../components/common/ErrorAlert';
import PageHero from '../components/ui/PageHero';
import FilterPills from '../components/ui/FilterPills';
import EmptyState from '../components/ui/EmptyState';
import { Link } from 'react-router-dom';
import { FaHistory, FaCalendarAlt, FaTh, FaList } from 'react-icons/fa';

const COUNT_ICONS = {
  workshop: '🛠️',
  seminar: '🎤',
  competition: '🏆',
  meetup: '🤝',
  cultural: '🎭',
  other: '📌',
};

export default function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState('all');
  const [layout, setLayout] = useState('bento');

  const fetchEvents = () => {
    setLoading(true);
    setError(false);
    api
      .get('/events')
      .then((res) => setEvents(res.data.data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchEvents(); }, []);

  const categories = useMemo(() => ['all', ...new Set(events.map((e) => e.category))], [events]);
  const filtered = filter === 'all' ? events : events.filter((e) => e.category === filter);

  const categoryCounts = useMemo(() => {
    const counts = {};
    events.forEach((e) => { counts[e.category] = (counts[e.category] || 0) + 1; });
    return counts;
  }, [events]);

  return (
    <section className="page-section">
      <PageHero
        badge="Discover & Participate"
        title="Our Events"
        subtitle="Explore workshops, seminars, competitions, and more. Every event is an opportunity to learn and grow."
      >
        <div className="flex items-center justify-center gap-3 flex-wrap">
          <Link
            to="/event-history"
            className="inline-flex items-center gap-2 text-sm font-medium text-accent hover:text-accent-dark dark:hover:text-accent-light transition-colors bg-accent/5 dark:bg-accent/10 px-4 py-2 rounded-xl"
          >
            <FaHistory size={13} /> Past Events
          </Link>
          <Link
            to="/calendar"
            className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-accent dark:hover:text-accent-light transition-colors bg-gray-100 dark:bg-dark-800 px-4 py-2 rounded-xl"
          >
            <FaCalendarAlt size={13} /> Calendar
          </Link>
        </div>
      </PageHero>

      <div className="page-container">
        {/* Stats row */}
        {!loading && !error && events.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 mb-12"
          >
            {categories.filter((c) => c !== 'all').map((cat, i) => (
              <motion.div
                key={cat}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4 + i * 0.05 }}
                onClick={() => setFilter(cat)}
                className={`cursor-pointer rounded-2xl p-4 text-center transition-all duration-300 border ${
                  filter === cat
                    ? 'bg-accent/10 dark:bg-accent/15 border-accent/30 scale-[1.02]'
                    : 'bg-white dark:bg-dark-800 border-gray-100 dark:border-dark-700 hover:border-accent/20'
                }`}
              >
                <span className="text-2xl">{COUNT_ICONS[cat] || '📌'}</span>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{categoryCounts[cat] || 0}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 capitalize mt-0.5">{cat}</p>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          {/* Category filter pills */}
          <FilterPills
            items={categories.map((cat) => ({
              key: cat,
              label: cat.charAt(0).toUpperCase() + cat.slice(1),
              count: cat !== 'all' ? categoryCounts[cat] || 0 : undefined,
            }))}
            active={filter}
            onChange={setFilter}
          />

          {/* Layout toggle */}
          <div className="flex items-center gap-1 bg-gray-100 dark:bg-dark-800 rounded-xl p-1">
            <button
              onClick={() => setLayout('bento')}
              className={`p-2 rounded-lg transition-all ${layout === 'bento' ? 'bg-white dark:bg-dark-700 text-accent shadow-sm' : 'text-gray-400'}`}
              aria-label="Bento layout"
            >
              <FaTh size={14} />
            </button>
            <button
              onClick={() => setLayout('list')}
              className={`p-2 rounded-lg transition-all ${layout === 'list' ? 'bg-white dark:bg-dark-700 text-accent shadow-sm' : 'text-gray-400'}`}
              aria-label="List layout"
            >
              <FaList size={14} />
            </button>
          </div>
        </div>

        {/* Results count */}
        {!loading && !error && (
          <p className="text-sm text-gray-400 dark:text-gray-500 mb-6">
            Showing {filtered.length} event{filtered.length !== 1 && 's'}
            {filter !== 'all' && ` in ${filter}`}
          </p>
        )}

        {loading ? (
          <Loader />
        ) : error ? (
          <ErrorAlert message="Failed to load events." onRetry={fetchEvents} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon="🎪"
            title="No events found."
            action={filter !== 'all' ? 'Clear filter' : undefined}
            onAction={filter !== 'all' ? () => setFilter('all') : undefined}
          />
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={filter + layout}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className={
                layout === 'bento'
                  ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-auto'
                  : 'flex flex-col gap-4'
              }
            >
              {filtered.map((event, i) => (
                <motion.div
                  key={event._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04, duration: 0.4 }}
                  className={
                    layout === 'bento' && i === 0
                      ? 'md:col-span-2 md:row-span-1'
                      : ''
                  }
                >
                  <EventCard event={event} featured={layout === 'bento' && i === 0} compact={layout === 'list'} />
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </section>
  );
}
