import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../api/axios';
import Loader from '../components/common/Loader';
import RegistrationForm from '../components/events/RegistrationForm';
import GlassPanel from '../components/ui/GlassPanel';
import MotionButton from '../components/ui/MotionButton';
import { FaCalendarAlt, FaClock, FaMapMarkerAlt, FaArrowLeft, FaUsers, FaHourglass, FaShareAlt } from 'react-icons/fa';

function CountdownTimer({ targetDate }) {
  const [time, setTime] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    const calc = () => {
      const diff = new Date(targetDate) - new Date();
      if (diff <= 0) { setExpired(true); return; }
      setTime({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        mins: Math.floor((diff % 3600000) / 60000),
        secs: Math.floor((diff % 60000) / 1000),
      });
    };
    calc();
    const id = setInterval(calc, 1000);
    return () => clearInterval(id);
  }, [targetDate]);

  if (expired) return null;

  const units = [
    { label: 'Days', value: time.days },
    { label: 'Hours', value: time.hours },
    { label: 'Mins', value: time.mins },
    { label: 'Secs', value: time.secs },
  ];

  return (
    <div className="flex items-center gap-3">
      {units.map((u, i) => (
        <div key={u.label} className="flex items-center gap-3">
          <div className="text-center">
            <motion.span
              key={u.value}
              initial={{ y: -8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="block text-2xl md:text-3xl font-bold text-white tabular-nums"
            >
              {String(u.value).padStart(2, '0')}
            </motion.span>
            <span className="text-[10px] uppercase tracking-wider text-white/50 font-medium">{u.label}</span>
          </div>
          {i < units.length - 1 && <span className="text-white/20 text-xl font-light">:</span>}
        </div>
      ))}
    </div>
  );
}

export default function EventDetails() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [regCount, setRegCount] = useState(null);

  useEffect(() => {
    api
      .get(`/events/${id}`)
      .then((res) => setEvent(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));

    api
      .get('/registrations/counts')
      .then((res) => { setRegCount(res.data.data[id] || 0); })
      .catch(() => {});
  }, [id]);

  if (loading) return <Loader />;
  if (!event)
    return (
      <div className="text-center py-20 text-gray-500 dark:text-gray-400 min-h-screen bg-white dark:bg-dark-900">
        Event not found.{' '}
        <Link to="/events" className="text-accent hover:text-accent-dark underline">Go back</Link>
      </div>
    );

  const dateStr = new Date(event.date).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const isUpcoming = new Date(event.date) > new Date();

  const metaItems = [
    { icon: FaCalendarAlt, label: dateStr },
    { icon: FaClock, label: event.time },
    { icon: FaMapMarkerAlt, label: event.venue },
    regCount !== null && { icon: FaUsers, label: `${regCount} registered` },
    event.registrationDeadline && {
      icon: FaHourglass,
      label: `Deadline: ${new Date(event.registrationDeadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`,
    },
  ].filter(Boolean);

  return (
    <section className="min-h-screen bg-gradient-to-b from-gray-50 via-white to-gray-50 dark:from-dark-900 dark:via-dark-900 dark:to-dark-900">
      {/* ── Immersive Hero ── */}
      <div className="relative h-[50vh] md:h-[60vh] overflow-hidden">
        {event.image ? (
          <motion.img
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.2 }}
            src={event.image}
            alt={event.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-accent via-purple-500 to-pink-500 flex items-center justify-center text-white/20 text-[200px] font-bold">
            {event.title.charAt(0)}
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/10" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/30 to-transparent" />

        {/* Back button */}
        <Link
          to="/events"
          className="absolute top-6 left-6 z-20 inline-flex items-center gap-2 text-white/80 hover:text-white bg-white/10 backdrop-blur-md rounded-2xl px-4 py-2.5 text-sm font-medium transition-all hover:bg-white/20 border border-white/10"
        >
          <FaArrowLeft size={12} /> Back
        </Link>

        {/* Share button */}
        <button
          onClick={() => navigator.clipboard?.writeText(window.location.href)}
          className="absolute top-6 right-6 z-20 text-white/60 hover:text-white bg-white/10 backdrop-blur-md rounded-2xl p-2.5 transition-all hover:bg-white/20 border border-white/10"
          aria-label="Share"
        >
          <FaShareAlt size={14} />
        </button>

        {/* Hero content */}
        <div className="absolute bottom-0 left-0 right-0 z-10 p-6 md:p-10 max-w-5xl mx-auto">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-block text-xs font-semibold px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md text-white/90 capitalize border border-white/10 mb-4"
          >
            {event.category}
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-3xl md:text-5xl lg:text-6xl font-extrabold text-white tracking-tight max-w-3xl"
          >
            {event.title}
          </motion.h1>

          {isUpcoming && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mt-5"
            >
              <p className="text-white/40 text-xs uppercase tracking-widest font-semibold mb-2">Event starts in</p>
              <CountdownTimer targetDate={event.date} />
            </motion.div>
          )}
        </div>
      </div>

      {/* ── Main Content ── */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20 pb-24">
        {/* Glassmorphic info card */}
        <GlassPanel className="p-6 md:p-8 mb-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {metaItems.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.05 }}
                className="flex items-start gap-3"
              >
                <div className="p-2 rounded-xl bg-accent/10 dark:bg-accent/15 shrink-0">
                  <item.icon className="text-accent" size={14} />
                </div>
                <span className="text-sm text-gray-600 dark:text-gray-300 leading-snug">{item.label}</span>
              </motion.div>
            ))}
          </div>
        </GlassPanel>

        {/* Two-column: description + sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Description */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="lg:col-span-2"
          >
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">About this Event</h2>
            <div className="prose prose-lg max-w-none text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-line dark:prose-invert">
              {event.description}
            </div>
          </motion.div>

          {/* Sidebar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="space-y-6"
          >
            {/* Registration card */}
            <div className="bg-white dark:bg-dark-800 rounded-3xl border border-gray-100 dark:border-dark-700 p-6 shadow-sm">
              <h3 className="font-bold text-gray-900 dark:text-white mb-4">Registration</h3>
              {event.registrationOpen ? (
                <>
                  {!showForm ? (
                    <MotionButton onClick={() => setShowForm(true)} className="w-full">
                      Register Now
                    </MotionButton>
                  ) : (
                    <RegistrationForm eventId={event._id} onClose={() => setShowForm(false)} />
                  )}
                </>
              ) : (
                <div className="text-center py-4 px-3 rounded-2xl bg-gray-50 dark:bg-dark-700/50 border border-gray-100 dark:border-dark-600">
                  <p className="text-gray-500 dark:text-gray-400 text-sm">Registration is closed for this event.</p>
                </div>
              )}
            </div>

            {/* Quick facts */}
            <div className="bg-white dark:bg-dark-800 rounded-3xl border border-gray-100 dark:border-dark-700 p-6 shadow-sm">
              <h3 className="font-bold text-gray-900 dark:text-white mb-3">Quick Facts</h3>
              <dl className="space-y-3">
                <div>
                  <dt className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wider">Category</dt>
                  <dd className="text-sm font-medium text-gray-900 dark:text-white capitalize mt-0.5">{event.category}</dd>
                </div>
                <div>
                  <dt className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wider">Status</dt>
                  <dd className="mt-0.5">
                    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${
                      isUpcoming
                        ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${isUpcoming ? 'bg-green-500' : 'bg-gray-400'}`} />
                      {isUpcoming ? 'Upcoming' : 'Past Event'}
                    </span>
                  </dd>
                </div>
                {regCount !== null && (
                  <div>
                    <dt className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wider">Registrations</dt>
                    <dd className="text-sm font-medium text-gray-900 dark:text-white mt-0.5">{regCount}</dd>
                  </div>
                )}
              </dl>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
