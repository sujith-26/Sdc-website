import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../api/axios';
import Loader from '../components/common/Loader';
import ErrorAlert from '../components/common/ErrorAlert';
import SectionTitle from '../components/ui/SectionTitle';
import { FaArrowLeft, FaCalendarAlt, FaMapMarkerAlt, FaFilter } from 'react-icons/fa';

const categoryColors = {
  workshop: 'bg-blue-500',
  seminar: 'bg-green-500',
  competition: 'bg-red-500',
  meetup: 'bg-yellow-500',
  cultural: 'bg-purple-500',
  other: 'bg-gray-500',
};

const categoryBadge = {
  workshop: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  seminar: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  competition: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  meetup: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  cultural: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  other: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400',
};

export default function EventHistory() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [filterCat, setFilterCat] = useState('all');

  const fetchEvents = () => {
    setLoading(true);
    setError(false);
    api
      .get('/events')
      .then((res) => {
        const past = res.data.data
          .filter((e) => !e.isActive || new Date(e.date) < new Date())
          .sort((a, b) => new Date(b.date) - new Date(a.date));
        setEvents(past);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchEvents(); }, []);

  const categories = useMemo(
    () => ['all', ...new Set(events.map((e) => e.category))],
    [events]
  );

  const filtered = filterCat === 'all' ? events : events.filter((e) => e.category === filterCat);

  const grouped = useMemo(() => {
    const map = new Map();
    filtered.forEach((e) => {
      const year = new Date(e.date).getFullYear();
      if (!map.has(year)) map.set(year, []);
      map.get(year).push(e);
    });
    return [...map.entries()].sort(([a], [b]) => b - a);
  }, [filtered]);

  return (
    <section className="py-20 bg-white dark:bg-dark-900 min-h-screen">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/events" className="inline-flex items-center gap-1 text-accent hover:text-accent-dark mb-6 transition-colors">
          <FaArrowLeft size={14} /> Back to Events
        </Link>

        <SectionTitle title="Event Timeline" subtitle="A look back at our journey through events and activities." />

        {/* Category filter */}
        {categories.length > 2 && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap gap-2 justify-center mb-10">
            <FaFilter className="text-gray-400 dark:text-gray-500 mt-2" />
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilterCat(cat)}
                className={`px-5 py-2 rounded-xl text-sm font-medium transition-all ${
                  filterCat === cat
                    ? 'bg-accent text-white shadow-lg shadow-accent/25'
                    : 'bg-gray-100 dark:bg-dark-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-dark-600'
                }`}
              >
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </button>
            ))}
          </motion.div>
        )}

        {loading ? (
          <Loader />
        ) : error ? (
          <ErrorAlert onRetry={fetchEvents} />
        ) : grouped.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 text-center py-20">No past events yet.</p>
        ) : (
          <div className="relative">
            {/* Center line */}
            <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-accent/20 -translate-x-1/2 hidden md:block" />

            {grouped.map(([year, yearEvents]) => (
              <div key={year}>
                {/* Year badge */}
                <div className="flex justify-center mb-8 mt-4">
                  <motion.span
                    initial={{ scale: 0.8, opacity: 0 }}
                    whileInView={{ scale: 1, opacity: 1 }}
                    viewport={{ once: true }}
                    className="relative z-10 bg-accent text-white px-6 py-2 rounded-full text-lg font-bold shadow-lg shadow-accent/25"
                  >
                    {year}
                  </motion.span>
                </div>

                {yearEvents.map((event, idx) => {
                  const isLeft = idx % 2 === 0;
                  const dateStr = new Date(event.date).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                  });

                  return (
                    <div key={event._id} className="relative mb-8 md:mb-12">
                      {/* Desktop: alternating layout */}
                      <div className="hidden md:grid md:grid-cols-2 md:gap-8 items-center">
                        <div className={isLeft ? '' : 'order-2'}>
                          {isLeft && (
                            <TimelineCard event={event} dateStr={dateStr} align="right" delay={idx * 0.1} />
                          )}
                        </div>
                        <div className={isLeft ? 'order-2' : ''}>
                          {!isLeft && (
                            <TimelineCard event={event} dateStr={dateStr} align="left" delay={idx * 0.1} />
                          )}
                        </div>
                      </div>

                      {/* Center dot */}
                      <div className="hidden md:block absolute left-1/2 top-6 -translate-x-1/2 z-10">
                        <div className={`w-4 h-4 rounded-full border-4 border-white dark:border-dark-900 shadow ${categoryColors[event.category] || categoryColors.other}`} />
                      </div>

                      {/* Mobile: stacked */}
                      <div className="md:hidden">
                        <TimelineCard event={event} dateStr={dateStr} align="left" delay={idx * 0.05} />
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}

            {/* Timeline end dot */}
            <div className="hidden md:flex justify-center mt-4">
              <div className="w-3 h-3 rounded-full bg-accent/30" />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function TimelineCard({ event, dateStr, align, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: align === 'right' ? 30 : -30 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ delay }}
    >
      <Link
        to={`/events/${event._id}`}
        className={`group block bg-white dark:bg-dark-800 rounded-2xl shadow-sm hover:shadow-lg dark:shadow-black/20 transition-all p-5 border border-gray-100 dark:border-dark-700 hover:border-accent/30 ${
          align === 'right' ? 'md:text-right' : ''
        }`}
      >
        {event.image && (
          <div className="h-40 rounded-xl overflow-hidden mb-4">
            <img
              src={event.image}
              alt={event.title}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </div>
        )}

        <div className={`flex items-center gap-2 mb-2 ${align === 'right' ? 'md:justify-end' : ''}`}>
          <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${categoryBadge[event.category] || categoryBadge.other}`}>
            {event.category}
          </span>
        </div>

        <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-accent transition-colors line-clamp-1">
          {event.title}
        </h3>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1 line-clamp-2">{event.description}</p>

        <div className={`flex items-center gap-4 mt-3 text-sm text-gray-400 dark:text-gray-500 ${align === 'right' ? 'md:justify-end' : ''}`}>
          <span className="flex items-center gap-1"><FaCalendarAlt className="text-accent" /> {dateStr}</span>
          {event.venue && (
            <span className="flex items-center gap-1"><FaMapMarkerAlt className="text-accent" /> {event.venue}</span>
          )}
        </div>
      </Link>
    </motion.div>
  );
}
