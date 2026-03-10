import { useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import BlogCard from '../components/blog/BlogCard';
import Loader from '../components/common/Loader';
import ErrorAlert from '../components/common/ErrorAlert';
import PageHero from '../components/ui/PageHero';
import StatGrid from '../components/ui/StatGrid';
import FilterPills from '../components/ui/FilterPills';
import EmptyState from '../components/ui/EmptyState';
import { FaSearch, FaTimes, FaNewspaper, FaTags, FaFire } from 'react-icons/fa';

export default function Blog() {
  const [searchParams] = useSearchParams();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState('');
  const [activeTag, setActiveTag] = useState(searchParams.get('tag') || 'all');

  const fetchPosts = () => {
    setLoading(true);
    setError(false);
    api
      .get('/blog')
      .then((res) => setPosts(res.data.data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchPosts(); }, []);

  const allTags = useMemo(() => {
    const tagSet = new Set();
    posts.forEach((p) => p.tags?.forEach((t) => tagSet.add(t)));
    return [...tagSet].sort();
  }, [posts]);

  const filtered = useMemo(() => {
    let result = posts;
    if (activeTag !== 'all') {
      result = result.filter((p) => p.tags?.includes(activeTag));
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.content.toLowerCase().includes(q) ||
          p.author?.toLowerCase().includes(q) ||
          p.tags?.some((t) => t.toLowerCase().includes(q))
      );
    }
    return result;
  }, [posts, activeTag, search]);

  // Stats
  const stats = useMemo(() => [
    { icon: FaNewspaper, label: 'Total Posts', value: posts.length, color: 'from-blue-500 to-cyan-500' },
    { icon: FaTags, label: 'Topics', value: allTags.length, color: 'from-purple-500 to-violet-500' },
    { icon: FaFire, label: 'This Month', value: posts.filter((p) => { const d = new Date(p.createdAt); const now = new Date(); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); }).length, color: 'from-orange-500 to-red-500' },
  ], [posts, allTags]);

  return (
    <section className="page-section">
      <PageHero
        badge="Announcements & Blog"
        title="Stories & Insights"
        subtitle="Insights, stories, and knowledge shared by our club members."
      />

      <div className="page-container">
        {/* Stat cards */}
        <StatGrid items={stats} columns="3" className="max-w-lg mx-auto" />

        {/* Search bar */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="max-w-xl mx-auto mb-8"
        >
          <div className="relative group">
            <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 group-focus-within:text-accent transition-colors" size={14} />
            <input
              type="text"
              placeholder="Search posts by title, content, or author..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-10 py-3.5 rounded-2xl border-2 border-gray-200 dark:border-dark-600 bg-white dark:bg-dark-800 text-gray-900 dark:text-white focus:outline-none focus:border-accent focus:shadow-lg focus:shadow-accent/10 transition-all text-sm placeholder:text-gray-400 dark:placeholder:text-gray-500"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors"
              >
                <FaTimes size={12} />
              </button>
            )}
          </div>
        </motion.div>

        {/* Tag filter */}
        {allTags.length > 0 && (
          <FilterPills
            items={[
              { key: 'all', label: 'All Posts' },
              ...allTags.map((tag) => ({ key: tag, label: tag })),
            ]}
            active={activeTag}
            onChange={setActiveTag}
            className="justify-center mb-12"
          />
        )}

        {loading ? (
          <Loader />
        ) : error ? (
          <ErrorAlert message="Failed to load blog posts." onRetry={fetchPosts} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon="📝"
            title={search || activeTag !== 'all' ? 'No posts match your search.' : 'No blog posts yet.'}
          />
        ) : (
          <>
            <div className="flex items-center justify-between mb-8">
              <p className="text-sm text-gray-400 dark:text-gray-500">
                {filtered.length} post{filtered.length !== 1 && 's'}
                {activeTag !== 'all' && <span> in <span className="text-accent font-medium">{activeTag}</span></span>}
              </p>
            </div>

            {/* Featured first post */}
            {filtered.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
              >
                <BlogCard post={filtered[0]} featured />
              </motion.div>
            )}

            {/* Rest of posts grid */}
            <AnimatePresence mode="popLayout">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.slice(1).map((post, idx) => (
                  <motion.div
                    key={post._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: idx * 0.05 }}
                    layout
                  >
                    <BlogCard post={post} />
                  </motion.div>
                ))}
              </div>
            </AnimatePresence>
          </>
        )}
      </div>
    </section>
  );
}
