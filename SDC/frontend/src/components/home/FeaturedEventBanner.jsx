import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaCalendarAlt, FaClock, FaMapMarkerAlt, FaArrowRight } from 'react-icons/fa';

function useCountdown(targetDate) {
  const [timeLeft, setTimeLeft] = useState(getTimeLeft(targetDate));

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(getTimeLeft(targetDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  return timeLeft;
}

function getTimeLeft(targetDate) {
  const diff = new Date(targetDate) - new Date();
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    expired: false,
  };
}

function CountdownUnit({ value, label }) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-16 h-16 sm:w-20 sm:h-20 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20 flex items-center justify-center">
        <motion.span
          key={value}
          initial={{ y: -10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-2xl sm:text-3xl font-bold text-white tabular-nums"
        >
          {String(value).padStart(2, '0')}
        </motion.span>
      </div>
      <span className="text-xs text-white/60 mt-2 font-medium uppercase tracking-wider">{label}</span>
    </div>
  );
}

export default function FeaturedEventBanner({ event }) {
  const countdown = useCountdown(event.registrationDeadline || event.date);

  const dateStr = new Date(event.date).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <section className="relative overflow-hidden">
      {/* Background image */}
      <div className="absolute inset-0">
        {event.image ? (
          <img src={event.image} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-accent to-purple-600" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-dark-900/90 via-dark-900/80 to-dark-900/60" />
      </div>

      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-accent/20 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/20 rounded-full blur-[100px] translate-y-1/2 -translate-x-1/2" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid lg:grid-cols-2 gap-10 items-center">
          {/* Left — Info */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent-light bg-accent/20 px-3 py-1 rounded-full mb-4">
              <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
              Featured Event
            </span>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight">
              {event.title}
            </h2>

            <p className="text-white/70 mt-4 text-base sm:text-lg leading-relaxed line-clamp-3">
              {event.description}
            </p>

            <div className="flex flex-wrap gap-5 mt-6 text-sm text-white/70">
              <span className="flex items-center gap-2">
                <FaCalendarAlt className="text-accent" /> {dateStr}
              </span>
              <span className="flex items-center gap-2">
                <FaClock className="text-accent" /> {event.time}
              </span>
              <span className="flex items-center gap-2">
                <FaMapMarkerAlt className="text-accent" /> {event.venue}
              </span>
            </div>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to={`/events/${event._id}`}
                className="inline-flex items-center gap-2 bg-accent hover:bg-accent-dark text-white px-6 py-3 rounded-xl font-semibold transition-colors shadow-lg shadow-accent/25"
              >
                Register Now <FaArrowRight size={14} />
              </Link>
              <Link
                to="/events"
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-xl font-semibold transition-colors border border-white/20"
              >
                All Events
              </Link>
            </div>
          </motion.div>

          {/* Right — Countdown */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="flex flex-col items-center lg:items-end"
          >
            <p className="text-white/60 text-sm font-medium uppercase tracking-widest mb-4">
              {countdown.expired
                ? 'Event has started!'
                : event.registrationDeadline
                  ? 'Registration closes in'
                  : 'Event starts in'}
            </p>

            {!countdown.expired && (
              <div className="flex gap-3 sm:gap-4">
                <CountdownUnit value={countdown.days} label="Days" />
                <CountdownUnit value={countdown.hours} label="Hours" />
                <CountdownUnit value={countdown.minutes} label="Mins" />
                <CountdownUnit value={countdown.seconds} label="Secs" />
              </div>
            )}

            {countdown.expired && (
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20 px-8 py-6 text-center">
                <p className="text-xl font-bold text-white">Event is Live!</p>
                <p className="text-white/60 text-sm mt-1">Check the event page for details</p>
              </div>
            )}

            <span className="inline-block text-xs font-medium px-3 py-1 rounded-full bg-white/10 text-white/50 mt-6 capitalize">
              {event.category}
            </span>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
