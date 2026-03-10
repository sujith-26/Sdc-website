import { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import Loader from '../components/common/Loader';
import ErrorAlert from '../components/common/ErrorAlert';
import PageHero from '../components/ui/PageHero';
import BentoCard from '../components/ui/BentoCard';
import FilterPills from '../components/ui/FilterPills';
import EmptyState from '../components/ui/EmptyState';
import { FaSearch, FaFileAlt, FaFilePdf, FaVideo, FaLink, FaBook, FaDownload, FaBookmark, FaTh, FaList } from 'react-icons/fa';

const categoryMeta = {
  notes:  { icon: FaFileAlt, color: 'from-blue-500 to-blue-600', bg: 'bg-blue-500/10 text-blue-500 dark:text-blue-400', emoji: '📝' },
  slides: { icon: FaFileAlt, color: 'from-orange-500 to-orange-600', bg: 'bg-orange-500/10 text-orange-500 dark:text-orange-400', emoji: '📊' },
  ebook:  { icon: FaBook, color: 'from-green-500 to-green-600', bg: 'bg-green-500/10 text-green-500 dark:text-green-400', emoji: '📚' },
  video:  { icon: FaVideo, color: 'from-red-500 to-red-600', bg: 'bg-red-500/10 text-red-500 dark:text-red-400', emoji: '🎬' },
  link:   { icon: FaLink, color: 'from-purple-500 to-purple-600', bg: 'bg-purple-500/10 text-purple-500 dark:text-purple-400', emoji: '🔗' },
  other:  { icon: FaFilePdf, color: 'from-gray-500 to-gray-600', bg: 'bg-gray-500/10 text-gray-500 dark:text-gray-400', emoji: '📄' },
};

export default function Resources() {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [layout, setLayout] = useState('grid');

  const fetchResources = () => {
    setLoading(true);
    setError(false);
    api
      .get('/resources')
      .then((res) => setResources(res.data.data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchResources(); }, []);

  const categories = useMemo(
    () => ['all', ...new Set(resources.map((r) => r.category))],
    [resources]
  );

  const categoryCounts = useMemo(() => {
    const counts = {};
    resources.forEach((r) => { counts[r.category] = (counts[r.category] || 0) + 1; });
    return counts;
  }, [resources]);

  const filtered = useMemo(() => {
    let result = resources;
    if (filter !== 'all') result = result.filter((r) => r.category === filter);
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.description?.toLowerCase().includes(q) ||
          r.uploadedBy?.toLowerCase().includes(q)
      );
    }
    return result;
  }, [resources, filter, search]);

  return (
    <section className="page-section">
      <PageHero
        badge="Learning Hub"
        title="Resources"
        subtitle="Downloadable materials, guides, and reference documents curated by our members."
      />

      <div className="page-container">
        {/* Category stat cards */}
        {!loading && !error && resources.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 mb-10"
          >
            {categories.filter(c => c !== 'all').map((cat, i) => {
              const meta = categoryMeta[cat] || categoryMeta.other;
              return (
                <motion.button
                  key={cat}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 + i * 0.05 }}
                  onClick={() => setFilter(filter === cat ? 'all' : cat)}
                  className={`rounded-2xl p-4 text-center transition-all duration-300 border ${
                    filter === cat
                      ? 'bg-accent/10 dark:bg-accent/15 border-accent/30 scale-[1.03]'
                      : 'bg-white dark:bg-dark-800 border-gray-100 dark:border-dark-700 hover:border-accent/20'
                  }`}
                >
                  <span className="text-2xl">{meta.emoji}</span>
                  <p className="text-lg font-bold text-gray-900 dark:text-white mt-1">{categoryCounts[cat] || 0}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">{cat}</p>
                </motion.button>
              );
            })}
          </motion.div>
        )}

        {/* Search + controls */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-8">
          <div className="relative flex-1 max-w-md">
            <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" size={14} />
            <input
              type="text"
              placeholder="Search resources..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-2xl border border-gray-200 dark:border-dark-600 bg-white dark:bg-dark-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent text-sm shadow-sm"
            />
          </div>

          <div className="flex items-center gap-3">
            {/* Filter pills */}
            <FilterPills
              items={categories.map((cat) => ({
                key: cat,
                label: cat.charAt(0).toUpperCase() + cat.slice(1),
              }))}
              active={filter}
              onChange={setFilter}
            />

            {/* Layout toggle */}
            <div className="flex items-center gap-1 bg-gray-100 dark:bg-dark-800 rounded-xl p-1 shrink-0">
              <button
                onClick={() => setLayout('grid')}
                className={`p-2 rounded-lg transition-all ${layout === 'grid' ? 'bg-white dark:bg-dark-700 text-accent shadow-sm' : 'text-gray-400'}`}
                aria-label="Grid layout"
              >
                <FaTh size={13} />
              </button>
              <button
                onClick={() => setLayout('list')}
                className={`p-2 rounded-lg transition-all ${layout === 'list' ? 'bg-white dark:bg-dark-700 text-accent shadow-sm' : 'text-gray-400'}`}
                aria-label="List layout"
              >
                <FaList size={13} />
              </button>
            </div>
          </div>
        </div>

        {loading ? (
          <Loader />
        ) : error ? (
          <ErrorAlert message="Failed to load resources." onRetry={fetchResources} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon="📂"
            title={search || filter !== 'all' ? 'No resources match your search.' : 'No resources found.'}
            action={search || filter !== 'all' ? 'Clear filters' : undefined}
            onAction={search || filter !== 'all' ? () => { setFilter('all'); setSearch(''); } : undefined}
          />
        ) : (
          <>
            <p className="text-sm text-gray-400 dark:text-gray-500 mb-6">{filtered.length} resource{filtered.length !== 1 && 's'}</p>

            <AnimatePresence mode="wait">
              <motion.div
                key={filter + layout + search}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className={
                  layout === 'grid'
                    ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5'
                    : 'space-y-3 max-w-4xl mx-auto'
                }
              >
                {filtered.map((resource, idx) => {
                  const meta = categoryMeta[resource.category] || categoryMeta.other;
                  const Icon = meta.icon;

                  if (layout === 'list') {
                    return (
                      <motion.div
                        key={resource._id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.03 }}
                        className="group flex items-center gap-4 bg-white dark:bg-dark-800 rounded-2xl border border-gray-100 dark:border-dark-700 hover:border-accent/30 p-4 transition-all hover:shadow-lg hover:shadow-accent/5"
                      >
                        <div className={`shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br ${meta.color} flex items-center justify-center text-white`}>
                          <Icon size={18} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-gray-900 dark:text-white truncate group-hover:text-accent transition-colors">{resource.title}</h3>
                          <div className="flex items-center gap-2 mt-0.5 text-xs text-gray-400 dark:text-gray-500">
                            <span className="capitalize">{resource.category}</span>
                            {resource.uploadedBy && <><span>·</span><span>{resource.uploadedBy}</span></>}
                          </div>
                        </div>
                        <a
                          href={resource.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="shrink-0 p-2.5 text-accent hover:bg-accent/10 rounded-xl transition-colors"
                        >
                          <FaDownload size={15} />
                        </a>
                      </motion.div>
                    );
                  }

                  return (
                    <BentoCard key={resource._id} delay={idx * 0.04}>
                      <div className="p-6 h-full flex flex-col">
                        <div className="flex items-start justify-between mb-4">
                          <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${meta.color} flex items-center justify-center text-white shadow-lg shadow-black/10`}>
                            <Icon size={20} />
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full ${meta.bg}`}>
                              {resource.category}
                            </span>
                            <FaBookmark className="text-gray-300 dark:text-gray-600 hover:text-accent cursor-pointer transition-colors" size={14} />
                          </div>
                        </div>

                        <h3 className="font-bold text-gray-900 dark:text-white text-lg leading-snug line-clamp-2 group-hover:text-accent transition-colors">
                          {resource.title}
                        </h3>
                        {resource.description && (
                          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 line-clamp-2 leading-relaxed flex-1">
                            {resource.description}
                          </p>
                        )}

                        <div className="mt-4 pt-4 border-t border-gray-50 dark:border-dark-700 flex items-center justify-between">
                          <span className="text-xs text-gray-400 dark:text-gray-500">
                            {resource.uploadedBy && `by ${resource.uploadedBy}`}
                          </span>
                          <a
                            href={resource.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:text-accent-dark transition-colors"
                          >
                            Download <FaDownload size={12} />
                          </a>
                        </div>
                      </div>
                    </BentoCard>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </>
        )}
      </div>
    </section>
  );
}
