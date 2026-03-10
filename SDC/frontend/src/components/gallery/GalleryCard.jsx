import { motion } from 'framer-motion';

export default function GalleryCard({ image, onClick }) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      onClick={onClick}
      className="cursor-pointer group relative overflow-hidden rounded-2xl break-inside-avoid"
    >
      <img
        src={image.image}
        alt={image.title}
        loading="lazy"
        className="w-full object-cover group-hover:scale-110 transition-transform duration-500"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end">
        <div className="p-4 w-full">
          <p className="text-white font-medium truncate">{image.title}</p>
          {image.caption && (
            <p className="text-white/60 text-sm truncate">{image.caption}</p>
          )}
          {image.event && (
            <p className="text-accent-light text-xs truncate mt-0.5">{image.event.title}</p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
