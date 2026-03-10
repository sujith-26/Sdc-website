import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaUser, FaCalendarAlt, FaArrowRight } from 'react-icons/fa';

export default function BlogCard({ post, featured = false }) {
  const dateStr = new Date(post.createdAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const excerpt = post.content.replace(/<[^>]*>/g, '').slice(0, featured ? 220 : 120);

  if (featured) {
    return (
      <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.3 }}>
        <Link
          to={`/blog/${post._id}`}
          className="group block bg-white dark:bg-dark-800 rounded-3xl shadow-sm hover:shadow-xl dark:shadow-black/20 border border-gray-100 dark:border-dark-700 hover:border-accent/30 transition-all overflow-hidden"
        >
          <div className="grid grid-cols-1 md:grid-cols-2">
            <div className="h-56 md:h-auto bg-gradient-to-br from-accent to-purple-500 overflow-hidden relative">
              {post.thumbnail ? (
                <img
                  src={post.thumbnail}
                  alt={post.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
              ) : (
                <div className="flex items-center justify-center h-full min-h-[240px] text-white/80 text-7xl font-bold">
                  {post.title.charAt(0)}
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
              <div className="absolute top-4 left-4 px-3 py-1.5 bg-accent text-white text-xs font-bold rounded-lg shadow-lg">
                Featured
              </div>
            </div>

            <div className="p-8 flex flex-col justify-center">
              {post.tags?.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {post.tags.slice(0, 4).map((tag) => (
                    <span key={tag} className="text-xs bg-accent/10 text-accent dark:text-accent-light px-3 py-1 rounded-full font-medium">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white group-hover:text-accent transition-colors line-clamp-2 mb-3">
                {post.title}
              </h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm line-clamp-3 mb-5">
                {excerpt}...
              </p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-sm text-gray-400 dark:text-gray-500">
                  <span className="flex items-center gap-1.5"><FaUser size={11} /> {post.author}</span>
                  <span className="flex items-center gap-1.5"><FaCalendarAlt size={11} /> {dateStr}</span>
                </div>
                <span className="flex items-center gap-1.5 text-accent text-sm font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                  Read More <FaArrowRight size={11} />
                </span>
              </div>
            </div>
          </div>
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div whileHover={{ y: -6 }} transition={{ duration: 0.25 }} className="h-full">
      <Link
        to={`/blog/${post._id}`}
        className="group flex flex-col h-full bg-white dark:bg-dark-800 rounded-3xl shadow-sm hover:shadow-xl dark:shadow-black/20 border border-gray-100 dark:border-dark-700 hover:border-accent/30 transition-all overflow-hidden"
      >
        <div className="h-48 bg-gradient-to-br from-accent to-purple-500 overflow-hidden relative shrink-0">
          {post.thumbnail ? (
            <img
              src={post.thumbnail}
              alt={post.title}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
          ) : (
            <div className="flex items-center justify-center h-full text-white/80 text-5xl font-bold">
              {post.title.charAt(0)}
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
          {/* Date badge */}
          <div className="absolute top-3 right-3 bg-white/90 dark:bg-dark-800/90 backdrop-blur-sm rounded-xl px-3 py-1.5 text-center shadow-lg">
            <span className="text-xs font-medium text-gray-600 dark:text-gray-300">{dateStr}</span>
          </div>
        </div>

        <div className="p-5 flex flex-col flex-1">
          {post.tags?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-3">
              {post.tags.slice(0, 3).map((tag) => (
                <span key={tag} className="text-xs bg-accent/10 text-accent dark:text-accent-light px-2.5 py-0.5 rounded-full font-medium">
                  {tag}
                </span>
              ))}
            </div>
          )}

          <h3 className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-accent transition-colors line-clamp-2 mb-2">
            {post.title}
          </h3>
          <p className="text-gray-500 dark:text-gray-400 text-sm line-clamp-2 flex-1">
            {excerpt}...
          </p>

          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-dark-700 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-sm text-gray-400 dark:text-gray-500">
              <FaUser size={11} /> {post.author}
            </span>
            <span className="flex items-center gap-1 text-accent text-sm font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
              Read <FaArrowRight size={10} />
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
