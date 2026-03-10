import { useEffect, useState, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import api from '../api/axios';
import Loader from '../components/common/Loader';
import ErrorAlert from '../components/common/ErrorAlert';
import PageHero from '../components/ui/PageHero';
import EmptyState from '../components/ui/EmptyState';
import {
  FaArrowLeft,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaStar,
  FaTrophy,
  FaFlag,
  FaRocket,
  FaClock,
  FaExternalLinkAlt,
} from 'react-icons/fa';

const CATEGORY_THEME = {
  milestone:   { dot: 'bg-accent',       ring: 'ring-accent/30',   badge: 'bg-accent/10 text-accent dark:bg-accent/20', gradient: 'from-accent to-purple-500' },
  achievement: { dot: 'bg-amber-500',    ring: 'ring-amber-500/30', badge: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400', gradient: 'from-amber-500 to-orange-500' },
  founding:    { dot: 'bg-emerald-500',  ring: 'ring-emerald-500/30', badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400', gradient: 'from-emerald-500 to-green-500' },
  workshop:    { dot: 'bg-blue-500',     ring: 'ring-blue-500/30', badge: 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400', gradient: 'from-blue-500 to-cyan-500' },
  seminar:     { dot: 'bg-green-500',    ring: 'ring-green-500/30', badge: 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400', gradient: 'from-green-500 to-emerald-500' },
  competition: { dot: 'bg-red-500',      ring: 'ring-red-500/30', badge: 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400', gradient: 'from-red-500 to-rose-500' },
  meetup:      { dot: 'bg-yellow-500',   ring: 'ring-yellow-500/30', badge: 'bg-yellow-50 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400', gradient: 'from-yellow-500 to-amber-500' },
  cultural:    { dot: 'bg-purple-500',   ring: 'ring-purple-500/30', badge: 'bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400', gradient: 'from-purple-500 to-violet-500' },
  event:       { dot: 'bg-indigo-500',   ring: 'ring-indigo-500/30', badge: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400', gradient: 'from-indigo-500 to-blue-500' },
  other:       { dot: 'bg-gray-400',     ring: 'ring-gray-400/30', badge: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400', gradient: 'from-gray-400 to-gray-500' },
};

const CATEGORY_ICON = {
  milestone: FaStar,
  achievement: FaTrophy,
  founding: FaFlag,
  event: FaRocket,
  other: FaClock,
};

const VIEW_TABS = [
  { key: 'all', label: 'All', icon: '✦' },
  { key: 'events', label: 'Events', icon: '🎯' },
  { key: 'milestones', label: 'Milestones', icon: '⭐' },
];

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);
  return (
    <div className="fixed left-0 top-0 bottom-0 w-1 z-40 bg-gray-200/50 dark:bg-dark-700/50 hidden lg:block">
      <motion.div
        style={{ scaleY, transformOrigin: 'top' }}
        className="w-full h-full bg-gradient-to-b from-accent to-purple-500"
      />
    </div>
  );
}

export default function TimelinePage() {
  const [events, setEvents] = useState([]);
  const [milestones, setMilestones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [viewMode, setViewMode] = useState('all');
  const [filterCat, setFilterCat] = useState('all');
  const [expandedId, setExpandedId] = useState(null);
  const containerRef = useRef(null);

  useEffect(() => {
    let ignore = false;
    Promise.all([api.get('/events'), api.get('/timeline')])
      .then(([evRes, tlRes]) => {
        if (ignore) return;
        setEvents(
          evRes.data.data
            .filter((e) => !e.isActive || new Date(e.date) < new Date())
            .sort((a, b) => new Date(b.date) - new Date(a.date))
        );
        setMilestones(tlRes.data.data);
      })
      .catch(() => { if (!ignore) setError(true); })
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, []);

  const refetch = () => {
    setLoading(true);
    setError(false);
    Promise.all([api.get('/events'), api.get('/timeline')])
      .then(([evRes, tlRes]) => {
        setEvents(
          evRes.data.data
            .filter((e) => !e.isActive || new Date(e.date) < new Date())
            .sort((a, b) => new Date(b.date) - new Date(a.date))
        );
        setMilestones(tlRes.data.data);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  const allItems = useMemo(() => {
    const items = [];
    if (viewMode !== 'milestones') {
      events.forEach((e) => items.push({ ...e, _type: 'event', _sortDate: new Date(e.date) }));
    }
    if (viewMode !== 'events') {
      milestones.forEach((m) => items.push({ ...m, _type: 'milestone', _sortDate: new Date(m.date) }));
    }
    items.sort((a, b) => b._sortDate - a._sortDate);
    return items;
  }, [events, milestones, viewMode]);

  const categories = useMemo(() => {
    const cats = new Set();
    allItems.forEach((item) => cats.add(item.category));
    return ['all', ...cats];
  }, [allItems]);

  const filtered =
    filterCat === 'all' ? allItems : allItems.filter((i) => i.category === filterCat);

  const grouped = useMemo(() => {
    const map = new Map();
    filtered.forEach((item) => {
      const yr = item._sortDate.getFullYear();
      if (!map.has(yr)) map.set(yr, []);
      map.get(yr).push(item);
    });
    return [...map.entries()].sort(([a], [b]) => b - a);
  }, [filtered]);

  const totalCount = filtered.length;

  return (
    <section className="page-section">
      <ScrollProgress />

      <PageHero
        badge="Our Story"
        title="Our Journey"
        subtitle="Every milestone, every event — the story of how we grew, one chapter at a time."
      >
        <Link
          to="/events"
          className="inline-flex items-center gap-2 text-sm font-medium text-accent hover:text-accent-dark bg-accent/5 dark:bg-accent/10 px-4 py-2 rounded-xl transition-colors"
        >
          <FaArrowLeft size={12} /> Back to Events
        </Link>
      </PageHero>

      <div className="page-container" ref={containerRef}>
        {/* ── Controls ── */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
          {/* View tabs */}
          <div className="inline-flex rounded-2xl bg-white dark:bg-dark-800 border border-gray-100 dark:border-dark-700 p-1.5 shadow-sm">
            {VIEW_TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => { setViewMode(tab.key); setFilterCat('all'); }}
                className={`relative px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  viewMode === tab.key
                    ? 'bg-accent text-white shadow-md shadow-accent/25'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                }`}
              >
                <span className="mr-1.5">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>

          <span className="text-sm text-gray-400 dark:text-gray-500 bg-white dark:bg-dark-800 px-3 py-1.5 rounded-full border border-gray-100 dark:border-dark-700">
            {totalCount} {totalCount === 1 ? 'entry' : 'entries'}
          </span>
        </div>

        {/* Category filter chips */}
        {categories.length > 2 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-wrap gap-2 mb-10"
          >
            {categories.map((cat) => {
              const theme = CATEGORY_THEME[cat] || CATEGORY_THEME.other;
              const active = filterCat === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setFilterCat(cat)}
                  className={`px-4 py-2 rounded-xl text-xs font-medium border transition-all duration-300 ${
                    active
                      ? `${theme.badge} border-current shadow-sm`
                      : 'bg-white dark:bg-dark-800 border-gray-200 dark:border-dark-700 text-gray-500 dark:text-gray-400 hover:border-accent/30'
                  }`}
                >
                  {cat === 'all' ? 'All' : cat.charAt(0).toUpperCase() + cat.slice(1)}
                </button>
              );
            })}
          </motion.div>
        )}

        {/* ── Content ── */}
        {loading ? (
          <Loader />
        ) : error ? (
          <ErrorAlert onRetry={refetch} />
        ) : grouped.length === 0 ? (
          <EmptyState icon="⏳" title="No timeline entries yet." />
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={viewMode + filterCat}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {grouped.map(([year, yearItems], gi) => (
                <div key={year} className={gi > 0 ? 'mt-20' : ''}>
                  {/* ── Year header ── */}
                  <motion.div
                    initial={{ opacity: 0, y: 30, scale: 0.95 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true }}
                    className="flex items-center gap-4 mb-12"
                  >
                    <div className="relative">
                      <span className="text-5xl sm:text-6xl font-black bg-gradient-to-r from-accent to-purple-500 bg-clip-text text-transparent">
                        {year}
                      </span>
                      <div className="absolute -inset-4 bg-accent/5 rounded-3xl -z-10" />
                    </div>
                    <div className="flex-1 h-px bg-gradient-to-r from-accent/40 via-accent/10 to-transparent" />
                    <span className="text-xs text-gray-400 dark:text-gray-500 font-medium bg-white dark:bg-dark-800 px-3 py-1.5 rounded-full border border-gray-100 dark:border-dark-700">
                      {yearItems.length} {yearItems.length === 1 ? 'entry' : 'entries'}
                    </span>
                  </motion.div>

                  {/* ── Timeline items ── */}
                  <div className="relative">
                    {/* Vertical line */}
                    <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-accent/40 via-gray-200 to-transparent dark:via-dark-700 md:-translate-x-px" />

                    {yearItems.map((item, idx) => {
                      const isRight = idx % 2 !== 0;
                      const theme = CATEGORY_THEME[item.category] || CATEGORY_THEME.other;
                      const isMilestone = item._type === 'milestone';
                      const Icon = CATEGORY_ICON[item.category] || CATEGORY_ICON.other;
                      const dateStr = item._sortDate.toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                      });
                      const isExpanded = expandedId === item._id;

                      return (
                        <motion.div
                          key={item._id}
                          initial={{ opacity: 0, y: 40 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, margin: '-80px' }}
                          transition={{ delay: idx * 0.06, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
                          className="relative mb-12 md:mb-16 last:mb-0"
                        >
                          {/* ── Node dot ── */}
                          <div className="absolute left-6 md:left-1/2 top-6 -translate-x-1/2 z-10">
                            <motion.div
                              whileHover={{ scale: 1.3 }}
                              className={`flex items-center justify-center rounded-full border-[3px] border-white dark:border-dark-900 shadow-lg transition-transform ${
                                isMilestone
                                  ? `w-11 h-11 bg-gradient-to-br ${theme.gradient} ring-4 ${theme.ring}`
                                  : `w-5 h-5 ${theme.dot} ring-4 ${theme.ring}`
                              }`}
                            >
                              {isMilestone && <Icon className="text-white" size={14} />}
                            </motion.div>
                          </div>

                          {/* ── Card container ── */}
                          <div className={`pl-18 md:pl-0 md:grid md:grid-cols-2 md:gap-12`}>
                            {/* Left side */}
                            <div className={isRight ? 'hidden md:flex items-start justify-end' : ''}>
                              {!isRight && (
                                <TimelineCard
                                  item={item}
                                  dateStr={dateStr}
                                  theme={theme}
                                  isMilestone={isMilestone}
                                  Icon={Icon}
                                  align="right"
                                  expanded={isExpanded}
                                  onToggle={() => setExpandedId(isExpanded ? null : item._id)}
                                />
                              )}
                              {isRight && (
                                <motion.span
                                  initial={{ opacity: 0, x: 10 }}
                                  whileInView={{ opacity: 1, x: 0 }}
                                  viewport={{ once: true }}
                                  className="inline-block mt-7 mr-4 text-sm text-gray-400 dark:text-gray-500 font-medium"
                                >
                                  {dateStr}
                                </motion.span>
                              )}
                            </div>

                            {/* Right side */}
                            <div className={!isRight ? 'hidden md:flex items-start' : ''}>
                              {isRight && (
                                <TimelineCard
                                  item={item}
                                  dateStr={dateStr}
                                  theme={theme}
                                  isMilestone={isMilestone}
                                  Icon={Icon}
                                  align="left"
                                  expanded={isExpanded}
                                  onToggle={() => setExpandedId(isExpanded ? null : item._id)}
                                />
                              )}
                              {!isRight && (
                                <motion.span
                                  initial={{ opacity: 0, x: -10 }}
                                  whileInView={{ opacity: 1, x: 0 }}
                                  viewport={{ once: true }}
                                  className="inline-block mt-7 ml-4 text-sm text-gray-400 dark:text-gray-500 font-medium"
                                >
                                  {dateStr}
                                </motion.span>
                              )}
                            </div>

                            {/* Mobile card */}
                            <div className="md:hidden col-span-2 ml-12">
                              <TimelineCard
                                item={item}
                                dateStr={dateStr}
                                theme={theme}
                                isMilestone={isMilestone}
                                Icon={Icon}
                                align="left"
                                expanded={isExpanded}
                                onToggle={() => setExpandedId(isExpanded ? null : item._id)}
                              />
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}

                    {/* End cap */}
                    <div className="absolute left-6 md:left-1/2 bottom-0 -translate-x-1/2">
                      <div className="w-3 h-3 rounded-full bg-gradient-to-r from-accent to-purple-500 shadow-lg shadow-accent/30" />
                    </div>
                  </div>
                </div>
              ))}

              {/* Journey continues message */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-center mt-20 py-12"
              >
                <span className="text-4xl">🚀</span>
                <p className="text-gray-400 dark:text-gray-500 mt-3 text-lg font-medium">The journey continues...</p>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────
   Timeline Card Component
   ──────────────────────────────────────────────────────── */
function TimelineCard({ item, dateStr, theme, isMilestone, Icon, align, expanded, onToggle }) {
  const card = (
    <div
      onClick={item._type !== 'event' ? onToggle : undefined}
      className={`group relative bg-white dark:bg-dark-800 rounded-3xl overflow-hidden border transition-all duration-500 hover:-translate-y-1 hover:shadow-2xl dark:hover:shadow-black/30 ${
        isMilestone
          ? 'border-accent/20 dark:border-accent/15 shadow-md shadow-accent/5'
          : 'border-gray-100 dark:border-dark-700 shadow-sm hover:border-accent/20'
      } ${item._type !== 'event' ? 'cursor-pointer' : ''}`}
    >
      {/* Accent top gradient for milestones */}
      {isMilestone && (
        <div className={`h-1.5 bg-gradient-to-r ${theme.gradient}`} />
      )}

      {/* Image */}
      {item.image && (
        <div className="h-48 overflow-hidden relative">
          <img
            src={item.image}
            alt={item.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
        </div>
      )}

      <div className="p-5">
        {/* Badges row */}
        <div className={`flex items-center gap-2 flex-wrap ${align === 'right' ? 'md:justify-end' : ''}`}>
          {isMilestone && (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-accent">
              <Icon size={10} /> Milestone
            </span>
          )}
          <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full capitalize ${theme.badge}`}>
            {item.category}
          </span>
        </div>

        {/* Title */}
        <h3
          className={`mt-2.5 text-lg font-bold text-gray-900 dark:text-white group-hover:text-accent transition-colors ${
            expanded ? '' : 'line-clamp-2'
          } ${align === 'right' ? 'md:text-right' : ''}`}
        >
          {item.title}
        </h3>

        {/* Description */}
        <p className={`text-gray-500 dark:text-gray-400 text-sm mt-1.5 leading-relaxed ${
          expanded ? '' : 'line-clamp-2'
        } ${align === 'right' ? 'md:text-right' : ''}`}>
          {item.description}
        </p>

        {/* Meta */}
        <div
          className={`flex items-center gap-4 mt-4 pt-3 border-t border-gray-50 dark:border-dark-700 text-xs text-gray-400 dark:text-gray-500 ${
            align === 'right' ? 'md:justify-end' : ''
          }`}
        >
          <span className="inline-flex items-center gap-1">
            <FaCalendarAlt className="text-accent" size={11} /> {dateStr}
          </span>
          {item.venue && (
            <span className="inline-flex items-center gap-1">
              <FaMapMarkerAlt className="text-accent" size={11} /> {item.venue}
            </span>
          )}
          {item._type === 'event' && (
            <span className="inline-flex items-center gap-1 text-accent font-semibold ml-auto">
              View <FaExternalLinkAlt size={9} />
            </span>
          )}
        </div>
      </div>
    </div>
  );

  if (item._type === 'event') {
    return <Link to={`/events/${item._id}`}>{card}</Link>;
  }
  return card;
}
