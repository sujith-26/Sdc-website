import { Link } from 'react-router-dom';
import { FaCalendarAlt, FaMapMarkerAlt, FaClock, FaArrowRight } from 'react-icons/fa';
import { motion } from 'framer-motion';
import TiltCard from '../ui/TiltCard';

const categoryColors = {
  workshop: 'from-blue-500 to-blue-600',
  seminar: 'from-green-500 to-emerald-600',
  competition: 'from-red-500 to-rose-600',
  meetup: 'from-yellow-500 to-amber-600',
  cultural: 'from-purple-500 to-violet-600',
  other: 'from-gray-500 to-gray-600',
};

const categoryBadge = {
  workshop: 'bg-blue-500/15 text-blue-500 dark:text-blue-400 border-blue-500/20',
  seminar: 'bg-green-500/15 text-green-500 dark:text-green-400 border-green-500/20',
  competition: 'bg-red-500/15 text-red-500 dark:text-red-400 border-red-500/20',
  meetup: 'bg-yellow-500/15 text-yellow-600 dark:text-yellow-400 border-yellow-500/20',
  cultural: 'bg-purple-500/15 text-purple-500 dark:text-purple-400 border-purple-500/20',
  other: 'bg-gray-500/15 text-gray-500 dark:text-gray-400 border-gray-500/20',
};

export default function EventCard({ event, featured = false, compact = false }) {
  const dateStr = new Date(event.date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const dayNum = new Date(event.date).getDate();
  const monthShort = new Date(event.date).toLocaleDateString('en-IN', { month: 'short' });

  /* ── Compact / list layout ── */
  if (compact) {
    return (
      <Link
        to={`/events/${event._id}`}
        className="group flex items-center gap-5 bg-white dark:bg-dark-800 rounded-2xl border border-gray-100 dark:border-dark-700 hover:border-accent/30 transition-all p-4 hover:shadow-lg hover:shadow-accent/5"
      >
        <div className={`shrink-0 w-16 h-16 rounded-2xl bg-gradient-to-br ${categoryColors[event.category] || categoryColors.other} flex flex-col items-center justify-center text-white`}>
          <span className="text-xl font-bold leading-none">{dayNum}</span>
          <span className="text-[10px] uppercase tracking-wider opacity-80">{monthShort}</span>
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-gray-900 dark:text-white group-hover:text-accent transition-colors truncate">{event.title}</h3>
          <div className="flex items-center gap-3 mt-1 text-xs text-gray-400 dark:text-gray-500">
            <span className="flex items-center gap-1"><FaClock size={10} /> {event.time}</span>
            <span className="flex items-center gap-1"><FaMapMarkerAlt size={10} /> {event.venue}</span>
          </div>
        </div>
        <span className={`shrink-0 text-xs font-medium px-3 py-1 rounded-full border ${categoryBadge[event.category] || categoryBadge.other}`}>
          {event.category}
        </span>
        <FaArrowRight size={12} className="text-gray-300 dark:text-gray-600 group-hover:text-accent group-hover:translate-x-1 transition-all shrink-0" />
      </Link>
    );
  }

  /* ── Featured / bento card ── */
  return (
    <TiltCard>
      <Link
        to={`/events/${event._id}`}
        className={`group block bg-white dark:bg-dark-800 rounded-3xl border border-gray-100 dark:border-dark-700 hover:border-accent/30 dark:hover:border-accent/30 transition-all overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-accent/10 ${
          featured ? 'h-full' : ''
        }`}
      >
        {/* Image */}
        <div className={`relative overflow-hidden ${featured ? 'h-64 md:h-72' : 'h-52'}`}>
          {event.image ? (
            <img
              src={event.image}
              alt={event.title}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
            />
          ) : (
            <div className={`w-full h-full bg-gradient-to-br ${categoryColors[event.category] || categoryColors.other} flex items-center justify-center text-white/80 text-6xl font-bold`}>
              {event.title.charAt(0)}
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

          {/* Date badge */}
          <div className="absolute top-4 left-4 bg-white/90 dark:bg-dark-900/90 backdrop-blur-md rounded-2xl p-2.5 text-center min-w-[52px] shadow-lg">
            <span className="block text-xl font-bold text-gray-900 dark:text-white leading-none">{dayNum}</span>
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-accent mt-0.5">{monthShort}</span>
          </div>

          {/* Category */}
          <span className={`absolute top-4 right-4 text-xs font-semibold px-3.5 py-1.5 rounded-full border backdrop-blur-md ${categoryBadge[event.category] || categoryBadge.other}`}>
            {event.category}
          </span>

          {/* Bottom gradient info */}
          <div className="absolute bottom-0 left-0 right-0 p-5 pb-4">
            {featured && (
              <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-accent-light mb-2 bg-accent/20 backdrop-blur-md px-2 py-0.5 rounded-md">
                ✦ Featured
              </span>
            )}
            <h3 className={`font-bold text-white group-hover:text-accent-light transition-colors ${featured ? 'text-2xl' : 'text-lg'} line-clamp-2`}>
              {event.title}
            </h3>
          </div>
        </div>

        {/* Content */}
        <div className="p-5 pt-4">
          <p className="text-gray-500 dark:text-gray-400 text-sm line-clamp-2 leading-relaxed">{event.description}</p>

          <div className="mt-4 flex items-center gap-4 text-sm text-gray-400 dark:text-gray-500">
            <span className="flex items-center gap-1.5">
              <FaClock className="text-accent" size={12} /> {event.time}
            </span>
            <span className="flex items-center gap-1.5">
              <FaMapMarkerAlt className="text-accent" size={12} /> {event.venue}
            </span>
          </div>

          <motion.div
            className="mt-4 pt-4 border-t border-gray-50 dark:border-dark-700 flex items-center justify-between"
          >
            <span className="text-xs text-gray-400 dark:text-gray-500">{dateStr}</span>
            <span className="flex items-center gap-1.5 text-accent text-sm font-semibold opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-0 group-hover:translate-x-0">
              View Details <FaArrowRight size={11} className="group-hover:translate-x-1 transition-transform" />
            </span>
          </motion.div>
        </div>
      </Link>
    </TiltCard>
  );
}
