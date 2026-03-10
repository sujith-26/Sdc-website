import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import api from '../api/axios';
import Loader from '../components/common/Loader';
import { FaArrowLeft, FaUser, FaCalendarAlt, FaClock } from 'react-icons/fa';

function readingTime(text) {
  const words = text.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
}

export default function BlogPost() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/blog/${id}`)
      .then((res) => setPost(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!post) return;
    api.get('/blog').then((res) => {
      const others = res.data.data.filter(
        (p) =>
          p._id !== post._id &&
          p.tags?.some((t) => post.tags?.includes(t))
      );
      setRelated(others.slice(0, 3));
    }).catch(() => {});
  }, [post]);

  if (loading) return <Loader />;
  if (!post)
    return (
      <div className="text-center py-20 text-gray-500 dark:text-gray-400 min-h-screen bg-white dark:bg-dark-900">
        Post not found.{' '}
        <Link to="/blog" className="text-accent hover:text-accent-dark underline">Go back</Link>
      </div>
    );

  const mins = readingTime(post.content);

  return (
    <section className="py-20 bg-white dark:bg-dark-900 min-h-screen">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/blog" className="inline-flex items-center gap-1 text-accent hover:text-accent-dark mb-6 transition-colors">
          <FaArrowLeft size={14} /> Back to Blog
        </Link>

        {post.thumbnail && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="h-64 md:h-80 rounded-2xl overflow-hidden mb-8"
          >
            <img src={post.thumbnail} alt={post.title} loading="lazy" className="w-full h-full object-cover" />
          </motion.div>
        )}

        {post.tags?.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {post.tags.map((tag) => (
              <Link
                key={tag}
                to={`/blog?tag=${encodeURIComponent(tag)}`}
                className="text-xs bg-accent/10 text-accent dark:text-accent-light px-3 py-1 rounded-full hover:bg-accent/20 transition-colors"
              >
                {tag}
              </Link>
            ))}
          </div>
        )}

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-3xl md:text-4xl font-bold tracking-tight text-gray-900 dark:text-white mb-4"
        >
          {post.title}
        </motion.h1>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-500 dark:text-gray-400 mb-8 pb-8 border-b border-gray-100 dark:border-dark-700">
          <span className="flex items-center gap-1"><FaUser /> {post.author || 'SDC Team'}</span>
          <span className="flex items-center gap-1">
            <FaCalendarAlt />
            {new Date(post.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
          </span>
          <span className="flex items-center gap-1"><FaClock /> {mins} min read</span>
        </div>

        <div className="prose prose-lg max-w-none dark:prose-invert text-gray-700 dark:text-gray-300 leading-relaxed text-[17px]">
          <Markdown remarkPlugins={[remarkGfm]}>{post.content}</Markdown>
        </div>

        {/* Related posts */}
        {related.length > 0 && (
          <div className="mt-16 pt-8 border-t border-gray-100 dark:border-dark-700">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Related Posts</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {related.map((r) => (
                <Link
                  key={r._id}
                  to={`/blog/${r._id}`}
                  className="group block bg-gray-50 dark:bg-dark-800 rounded-2xl overflow-hidden hover:shadow-lg dark:shadow-black/20 border border-transparent dark:border-dark-700 hover:border-accent/30 transition-all"
                >
                  <div className="h-32 bg-gradient-to-br from-accent to-purple-500 overflow-hidden">
                    {r.thumbnail ? (
                      <img src={r.thumbnail} alt={r.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="flex items-center justify-center h-full text-white/80 text-2xl font-bold">
                        {r.title.charAt(0)}
                      </div>
                    )}
                  </div>
                  <div className="p-3">
                    <h4 className="font-medium text-gray-900 dark:text-white text-sm line-clamp-2 group-hover:text-accent transition-colors">
                      {r.title}
                    </h4>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{readingTime(r.content)} min read</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
