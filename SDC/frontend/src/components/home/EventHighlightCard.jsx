import { Link } from 'react-router-dom';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import { FaCalendarAlt, FaMapMarkerAlt, FaClock, FaArrowRight } from 'react-icons/fa';

const categoryGradients = {
  workshop: 'from-blue-500 to-indigo-600',
  seminar: 'from-emerald-500 to-teal-600',
  competition: 'from-red-500 to-rose-600',
  meetup: 'from-amber-500 to-orange-600',
  cultural: 'from-purple-500 to-pink-600',
  other: 'from-gray-500 to-slate-600',
};

export default function EventHighlightCard({ event, index = 0 }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useTransform(y, [-0.5, 0.5], [8, -8]);
  const rotateY = useTransform(x, [-0.5, 0.5], [-8, 8]);
  const glowX = useTransform(x, [-0.5, 0.5], ['30%', '70%']);
  const glowY = useTransform(y, [-0.5, 0.5], ['30%', '70%']);

  const handleMouse = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };
  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  const dateStr = new Date(event.date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const gradient = categoryGradients[event.category] || categoryGradients.other;

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={handleMouse}
      onMouseLeave={handleLeave}
      style={{ rotateX, rotateY, transformPerspective: 1000 }}
      className="relative group"
    >
      {/* Glow overlay that follows cursor */}
      <motion.div
        className="absolute -inset-px rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-0"
        style={{
          background: `radial-gradient(400px circle at ${glowX} ${glowY}, rgba(99,102,241,0.15), transparent 60%)`,
        }}
      />

      <Link
        to={`/events/${event._id}`}
        className="relative z-10 block bg-white dark:bg-dark-800 rounded-3xl border border-gray-100 dark:border-dark-700 group-hover:border-accent/30 transition-all overflow-hidden shadow-sm group-hover:shadow-2xl group-hover:shadow-accent/10"
      >
        {/* Image */}
        <div className="h-52 relative overflow-hidden">
          {event.image ? (
            <motion.img
              src={event.image}
              alt={event.title}
              loading="lazy"
              className="w-full h-full object-cover"
              whileHover={{ scale: 1.08 }}
              transition={{ duration: 0.6 }}
            />
          ) : (
            <div className={`w-full h-full bg-gradient-to-br ${gradient} flex items-center justify-center`}>
              <span className="text-white/20 text-8xl font-black">{event.title.charAt(0)}</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

          {/* Category badge */}
          <span className={`absolute top-4 left-4 text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-gradient-to-r ${gradient} text-white shadow-lg`}>
            {event.category}
          </span>

          {/* Date badge */}
          <div className="absolute bottom-4 right-4 bg-white/90 dark:bg-dark-900/90 backdrop-blur-md rounded-xl px-3 py-2 text-center shadow-lg">
            <p className="text-xs font-bold text-accent uppercase">
              {new Date(event.date).toLocaleDateString('en-IN', { month: 'short' })}
            </p>
            <p className="text-xl font-black text-gray-900 dark:text-white leading-none">
              {new Date(event.date).getDate()}
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white group-hover:text-accent transition-colors line-clamp-1">
            {event.title}
          </h3>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-2 line-clamp-2 leading-relaxed">
            {event.description}
          </p>

          <div className="mt-4 flex flex-wrap gap-3 text-xs text-gray-400 dark:text-gray-500">
            <span className="inline-flex items-center gap-1.5"><FaCalendarAlt className="text-accent" size={11} /> {dateStr}</span>
            <span className="inline-flex items-center gap-1.5"><FaClock className="text-accent" size={11} /> {event.time}</span>
            <span className="inline-flex items-center gap-1.5"><FaMapMarkerAlt className="text-accent" size={11} /> {event.venue}</span>
          </div>

          <div className="mt-5 flex items-center gap-1.5 text-accent font-semibold text-sm opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
            View Details <FaArrowRight size={11} className="group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
