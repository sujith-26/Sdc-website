import { useEffect, useState, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import Loader from '../components/common/Loader';
import ErrorAlert from '../components/common/ErrorAlert';
import PageHero from '../components/ui/PageHero';
import FilterPills from '../components/ui/FilterPills';
import EmptyState from '../components/ui/EmptyState';
import { FaChevronLeft, FaChevronRight, FaTimes, FaExpand, FaImages } from 'react-icons/fa';

export default function Gallery() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState('all');
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const fetchImages = () => {
    setLoading(true);
    setError(false);
    api
      .get('/gallery')
      .then((res) => setImages(res.data.data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchImages(); }, []);

  const albums = useMemo(() => {
    const map = new Map();
    map.set('all', { label: 'All Photos', count: images.length });
    const eventCounts = {};
    let generalCount = 0;
    images.forEach((img) => {
      if (img.event) {
        if (!eventCounts[img.event._id]) eventCounts[img.event._id] = { label: img.event.title, count: 0 };
        eventCounts[img.event._id].count++;
        map.set(img.event._id, eventCounts[img.event._id]);
      } else {
        generalCount++;
      }
    });
    if (generalCount > 0) map.set('general', { label: 'General', count: generalCount });
    return [...map.entries()];
  }, [images]);

  const filtered = useMemo(() => {
    if (filter === 'all') return images;
    if (filter === 'general') return images.filter((img) => !img.event);
    return images.filter((img) => img.event?._id === filter);
  }, [images, filter]);

  const openLightbox = (idx) => setLightboxIdx(idx);
  const closeLightbox = () => setLightboxIdx(null);
  const prev = () => setLightboxIdx((i) => (i > 0 ? i - 1 : filtered.length - 1));
  const next = () => setLightboxIdx((i) => (i < filtered.length - 1 ? i + 1 : 0));

  const touchStart = useRef(null);
  const handleTouchStart = (e) => { touchStart.current = e.touches[0].clientX; };
  const handleTouchEnd = (e) => {
    if (touchStart.current === null) return;
    const diff = touchStart.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) diff > 0 ? next() : prev();
    touchStart.current = null;
  };

  useEffect(() => {
    const handler = (e) => {
      if (lightboxIdx === null) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [lightboxIdx, filtered.length]);

  return (
    <section className="page-section">
      <PageHero
        badge="Visual Stories"
        title="Our Gallery"
        subtitle="Moments captured from our events, workshops, and activities. Every photo tells a story."
      />

      <div className="page-container">
        {/* Album filter pills */}
        {albums.length > 1 && (
          <FilterPills
            items={albums.map(([key, { label, count }]) => ({ key, label, count }))}
            active={filter}
            onChange={setFilter}
            className="justify-center mb-12"
          />
        )}

        {loading ? (
          <Loader />
        ) : error ? (
          <ErrorAlert message="Failed to load gallery." onRetry={fetchImages} />
        ) : filtered.length === 0 ? (
          <EmptyState icon="📷" title="No photos yet." />
        ) : (
          <>
            <p className="text-sm text-gray-400 dark:text-gray-500 text-center mb-8">
              {filtered.length} photo{filtered.length !== 1 && 's'}
            </p>

            {/* Masonry grid */}
            <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
              {filtered.map((img, idx) => (
                <motion.div
                  key={img._id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.4, delay: (idx % 8) * 0.04 }}
                  className="relative group cursor-pointer break-inside-avoid rounded-2xl overflow-hidden"
                  onClick={() => openLightbox(idx)}
                >
                  <img
                    src={img.image}
                    alt={img.title}
                    loading="lazy"
                    className="w-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />

                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col justify-end p-4">
                    <div className="translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                      <p className="text-white font-semibold truncate">{img.title}</p>
                      {img.caption && (
                        <p className="text-white/60 text-sm truncate mt-0.5">{img.caption}</p>
                      )}
                      {img.event && (
                        <p className="text-accent-light text-xs truncate mt-1">{img.event.title}</p>
                      )}
                    </div>
                    <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <div className="bg-white/10 backdrop-blur-md rounded-full p-2 border border-white/20">
                        <FaExpand className="text-white" size={12} />
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </>
        )}

        {/* ── Lightbox ── */}
        <AnimatePresence>
          {lightboxIdx !== null && filtered[lightboxIdx] && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex items-center justify-center"
              onClick={closeLightbox}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              {/* Nav buttons */}
              <button
                onClick={(e) => { e.stopPropagation(); prev(); }}
                className="absolute left-3 sm:left-8 top-1/2 -translate-y-1/2 z-10 text-white/40 hover:text-white p-3 rounded-2xl hover:bg-white/10 backdrop-blur-md transition-all border border-transparent hover:border-white/10"
              >
                <FaChevronLeft size={20} />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); next(); }}
                className="absolute right-3 sm:right-8 top-1/2 -translate-y-1/2 z-10 text-white/40 hover:text-white p-3 rounded-2xl hover:bg-white/10 backdrop-blur-md transition-all border border-transparent hover:border-white/10"
              >
                <FaChevronRight size={20} />
              </button>

              {/* Close */}
              <button
                onClick={closeLightbox}
                className="absolute top-4 right-4 z-10 text-white/40 hover:text-white p-2.5 rounded-2xl hover:bg-white/10 backdrop-blur-md transition-all border border-transparent hover:border-white/10"
              >
                <FaTimes size={18} />
              </button>

              {/* Image */}
              <div className="max-w-6xl w-full px-4 sm:px-20" onClick={(e) => e.stopPropagation()}>
                <motion.img
                  key={lightboxIdx}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  src={filtered[lightboxIdx].image}
                  alt={filtered[lightboxIdx].title}
                  className="w-full max-h-[80vh] object-contain rounded-2xl"
                />
                <div className="mt-6 flex items-start justify-between">
                  <div>
                    <p className="text-white font-semibold text-lg">{filtered[lightboxIdx].title}</p>
                    {filtered[lightboxIdx].caption && (
                      <p className="text-gray-400 text-sm mt-0.5">{filtered[lightboxIdx].caption}</p>
                    )}
                    {filtered[lightboxIdx].event && (
                      <p className="text-accent-light text-xs mt-1">{filtered[lightboxIdx].event.title}</p>
                    )}
                  </div>
                  <span className="text-gray-600 text-sm font-medium bg-white/5 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
                    {lightboxIdx + 1} / {filtered.length}
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
