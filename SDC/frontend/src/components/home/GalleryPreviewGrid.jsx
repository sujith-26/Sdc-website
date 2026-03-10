import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

export default function GalleryPreviewGrid({ images }) {
  if (!images?.length) return null;

  /* First 8 images — masonry-style spans */
  const spans = [
    'col-span-2 row-span-2',        // 0: large
    'col-span-1 row-span-1',        // 1
    'col-span-1 row-span-1',        // 2
    'col-span-1 row-span-2',        // 3: tall
    'col-span-1 row-span-1',        // 4
    'col-span-2 row-span-1',        // 5: wide
    'col-span-1 row-span-1',        // 6
    'col-span-1 row-span-1',        // 7
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 auto-rows-[180px] md:auto-rows-[200px] gap-3">
      {images.slice(0, 8).map((img, i) => (
        <motion.div
          key={img._id}
          initial={{ opacity: 0, scale: 0.92 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, delay: i * 0.06 }}
          className={`group relative overflow-hidden rounded-2xl cursor-pointer ${spans[i] || ''}`}
        >
          <img
            src={img.image}
            alt={img.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
          />
          {/* Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500 flex items-end">
            <div className="p-4 translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
              <p className="text-white font-semibold text-sm">{img.title}</p>
              {img.caption && <p className="text-white/60 text-xs mt-0.5">{img.caption}</p>}
            </div>
          </div>
        </motion.div>
      ))}

      {/* View all overlay card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.5 }}
      >
        <Link
          to="/gallery"
          className="flex items-center justify-center h-full rounded-2xl bg-accent/10 dark:bg-accent/5 border-2 border-dashed border-accent/30 hover:border-accent hover:bg-accent/20 transition-all group"
        >
          <div className="text-center">
            <span className="text-3xl font-black text-accent group-hover:scale-110 inline-block transition-transform">+</span>
            <p className="text-sm font-semibold text-accent mt-1">View All</p>
          </div>
        </Link>
      </motion.div>
    </div>
  );
}
