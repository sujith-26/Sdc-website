import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import Loader from '../components/common/Loader';
import ErrorAlert from '../components/common/ErrorAlert';
import SectionTitle from '../components/ui/SectionTitle';
import {
  FaChevronLeft,
  FaChevronRight,
  FaCalendarAlt,
  FaClock,
  FaMapMarkerAlt,
  FaArrowLeft,
} from 'react-icons/fa';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const categoryDot = {
  workshop: 'bg-blue-500',
  seminar: 'bg-green-500',
  competition: 'bg-red-500',
  meetup: 'bg-yellow-500',
  cultural: 'bg-purple-500',
  other: 'bg-gray-500',
};

export default function EventCalendar() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);

  useEffect(() => {
    let ignore = false;
    api
      .get('/events')
      .then((res) => { if (!ignore) setEvents(res.data.data); })
      .catch(() => { if (!ignore) setError(true); })
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, []);

  const refetch = () => {
    setLoading(true);
    setError(false);
    api
      .get('/events')
      .then((res) => setEvents(res.data.data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    const days = [];

    // Previous month's trailing days
    for (let i = firstDay - 1; i >= 0; i--) {
      days.push({ day: daysInPrevMonth - i, isCurrentMonth: false, date: new Date(year, month - 1, daysInPrevMonth - i) });
    }

    // Current month
    for (let d = 1; d <= daysInMonth; d++) {
      days.push({ day: d, isCurrentMonth: true, date: new Date(year, month, d) });
    }

    // Next month's leading days
    const remaining = 42 - days.length;
    for (let d = 1; d <= remaining; d++) {
      days.push({ day: d, isCurrentMonth: false, date: new Date(year, month + 1, d) });
    }

    return days;
  }, [year, month]);

  // Map events to dates
  const eventsByDate = useMemo(() => {
    const map = {};
    events.forEach((ev) => {
      const dateKey = new Date(ev.date).toDateString();
      if (!map[dateKey]) map[dateKey] = [];
      map[dateKey].push(ev);
    });
    return map;
  }, [events]);

  const selectedEvents = selectedDate
    ? eventsByDate[selectedDate.toDateString()] || []
    : [];

  const today = new Date().toDateString();

  const goToPrev = () => setCurrentDate(new Date(year, month - 1, 1));
  const goToNext = () => setCurrentDate(new Date(year, month + 1, 1));
  const goToToday = () => {
    setCurrentDate(new Date());
    setSelectedDate(new Date());
  };

  return (
    <section className="py-20 bg-white dark:bg-dark-900 min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          to="/events"
          className="inline-flex items-center gap-1 text-accent hover:text-accent-dark mb-6 transition-colors"
        >
          <FaArrowLeft size={14} /> Back to Events
        </Link>

        <SectionTitle
          title="Event Calendar"
          subtitle="Browse events by date in our interactive calendar view."
        />

        {loading ? (
          <Loader />
        ) : error ? (
          <ErrorAlert onRetry={refetch} />
        ) : (
          <div className="mt-10 grid lg:grid-cols-3 gap-8">
            {/* Calendar Grid */}
            <div className="lg:col-span-2">
              {/* Month navigation */}
              <div className="flex items-center justify-between mb-6">
                <button
                  onClick={goToPrev}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-800 transition-colors text-gray-600 dark:text-gray-400"
                >
                  <FaChevronLeft />
                </button>
                <div className="text-center">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                    {MONTHS[month]} {year}
                  </h3>
                  <button
                    onClick={goToToday}
                    className="text-xs text-accent hover:text-accent-dark mt-0.5"
                  >
                    Today
                  </button>
                </div>
                <button
                  onClick={goToNext}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-800 transition-colors text-gray-600 dark:text-gray-400"
                >
                  <FaChevronRight />
                </button>
              </div>

              {/* Day headers */}
              <div className="grid grid-cols-7 mb-2">
                {DAYS.map((day) => (
                  <div
                    key={day}
                    className="text-center text-xs font-semibold text-gray-400 dark:text-gray-500 py-2"
                  >
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar cells */}
              <div className="grid grid-cols-7 border-t border-l border-gray-100 dark:border-dark-700">
                {calendarDays.map((cell, i) => {
                  const cellDateStr = cell.date.toDateString();
                  const cellEvents = eventsByDate[cellDateStr] || [];
                  const isToday = cellDateStr === today;
                  const isSelected = selectedDate && cellDateStr === selectedDate.toDateString();

                  return (
                    <button
                      key={i}
                      onClick={() => setSelectedDate(cell.date)}
                      className={`relative min-h-[70px] sm:min-h-[90px] border-b border-r border-gray-100 dark:border-dark-700 p-1.5 text-left transition-colors ${
                        !cell.isCurrentMonth
                          ? 'bg-gray-50/50 dark:bg-dark-900/50'
                          : 'bg-white dark:bg-dark-900 hover:bg-gray-50 dark:hover:bg-dark-800'
                      } ${isSelected ? 'ring-2 ring-accent ring-inset' : ''}`}
                    >
                      <span
                        className={`text-xs font-medium inline-flex items-center justify-center w-6 h-6 rounded-full ${
                          isToday
                            ? 'bg-accent text-white'
                            : cell.isCurrentMonth
                              ? 'text-gray-700 dark:text-gray-300'
                              : 'text-gray-300 dark:text-gray-600'
                        }`}
                      >
                        {cell.day}
                      </span>

                      {/* Event dots */}
                      {cellEvents.length > 0 && (
                        <div className="flex gap-0.5 flex-wrap mt-1">
                          {cellEvents.slice(0, 3).map((ev) => (
                            <div
                              key={ev._id}
                              title={ev.title}
                              className={`w-1.5 h-1.5 rounded-full ${categoryDot[ev.category] || categoryDot.other}`}
                            />
                          ))}
                          {cellEvents.length > 3 && (
                            <span className="text-[8px] text-gray-400 ml-0.5">+{cellEvents.length - 3}</span>
                          )}
                        </div>
                      )}

                      {/* First event title (desktop) */}
                      {cellEvents.length > 0 && (
                        <p className="hidden sm:block text-[10px] text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-1">
                          {cellEvents[0].title}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Legend */}
              <div className="flex flex-wrap gap-3 mt-4 justify-center text-xs text-gray-500 dark:text-gray-400">
                {Object.entries(categoryDot).map(([cat, color]) => (
                  <span key={cat} className="flex items-center gap-1 capitalize">
                    <span className={`w-2 h-2 rounded-full ${color}`} /> {cat}
                  </span>
                ))}
              </div>
            </div>

            {/* Sidebar — selected day events */}
            <div className="lg:border-l lg:border-gray-100 lg:dark:border-dark-700 lg:pl-8">
              <h4 className="text-sm font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-4">
                {selectedDate
                  ? selectedDate.toLocaleDateString('en-IN', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })
                  : 'Select a date'}
              </h4>

              <AnimatePresence mode="wait">
                {selectedEvents.length === 0 ? (
                  <motion.p
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-gray-400 dark:text-gray-500 text-sm py-8 text-center"
                  >
                    {selectedDate ? 'No events on this date.' : 'Click a date to see events.'}
                  </motion.p>
                ) : (
                  <motion.div
                    key={selectedDate?.toDateString()}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="space-y-4"
                  >
                    {selectedEvents.map((ev) => (
                      <Link
                        key={ev._id}
                        to={`/events/${ev._id}`}
                        className="block bg-gray-50 dark:bg-dark-800 rounded-xl p-4 border border-gray-100 dark:border-dark-700 hover:border-accent/30 transition-all group"
                      >
                        {ev.image && (
                          <div className="h-32 rounded-lg overflow-hidden mb-3">
                            <img
                              src={ev.image}
                              alt={ev.title}
                              loading="lazy"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          </div>
                        )}
                        <span
                          className={`text-[10px] font-medium px-2 py-0.5 rounded-full capitalize ${
                            ev.isActive
                              ? 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                              : 'bg-gray-100 text-gray-500 dark:bg-dark-700 dark:text-gray-400'
                          }`}
                        >
                          {ev.isActive ? 'Active' : 'Past'}
                        </span>
                        <h5 className="font-semibold text-gray-900 dark:text-white mt-2 group-hover:text-accent transition-colors">
                          {ev.title}
                        </h5>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
                          {ev.description}
                        </p>
                        <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-400 dark:text-gray-500">
                          <span className="flex items-center gap-1">
                            <FaClock className="text-accent" /> {ev.time}
                          </span>
                          <span className="flex items-center gap-1">
                            <FaMapMarkerAlt className="text-accent" /> {ev.venue}
                          </span>
                        </div>
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
