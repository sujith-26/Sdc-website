import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiX, HiSpeakerphone } from 'react-icons/hi';
import api from '../../api/axios';

const PRIORITY_STYLES = {
  urgent: 'bg-red-500/90 text-white',
  high: 'bg-amber-500/90 text-white',
  medium: 'bg-accent/90 text-white',
  low: 'bg-gray-700/90 text-gray-200',
};

export default function AnnouncementBanner() {
  const [announcements, setAnnouncements] = useState([]);
  const [current, setCurrent] = useState(0);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    api.get('/announcements')
      .then((res) => {
        const active = (res.data.data || []).filter((a) => a.isActive);
        setAnnouncements(active);
      })
      .catch(() => {});
  }, []);

  // Auto rotate if multiple
  useEffect(() => {
    if (announcements.length <= 1) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % announcements.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [announcements.length]);

  if (dismissed || announcements.length === 0) return null;

  const ann = announcements[current];

  return (
    <AnimatePresence>
      <motion.div
        key={ann._id}
        initial={{ height: 0, opacity: 0 }}
        animate={{ height: 'auto', opacity: 1 }}
        exit={{ height: 0, opacity: 0 }}
        className={`relative overflow-hidden ${PRIORITY_STYLES[ann.priority] || PRIORITY_STYLES.medium}`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-center gap-3">
          <HiSpeakerphone className="w-4 h-4 shrink-0" />
          <p className="text-sm font-medium truncate">
            <span className="font-bold">{ann.title}</span>
            {ann.description && <span className="opacity-90"> — {ann.description}</span>}
          </p>
          {announcements.length > 1 && (
            <span className="text-xs opacity-75 shrink-0">
              {current + 1}/{announcements.length}
            </span>
          )}
          <button
            onClick={() => setDismissed(true)}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg hover:bg-white/20 transition-colors"
            aria-label="Dismiss announcements"
          >
            <HiX className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
