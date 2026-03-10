import { motion } from 'framer-motion';
import { FaFileAlt, FaFilePdf, FaVideo, FaLink, FaBook, FaDownload } from 'react-icons/fa';

const categoryIcons = {
  notes: FaFileAlt,
  slides: FaFileAlt,
  ebook: FaBook,
  video: FaVideo,
  link: FaLink,
  other: FaFilePdf,
};

const categoryColors = {
  notes: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
  slides: 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400',
  ebook: 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400',
  video: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
  link: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400',
  other: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
};

export default function ResourceCard({ resource }) {
  const Icon = categoryIcons[resource.category] || FaFilePdf;
  const colorClass = categoryColors[resource.category] || categoryColors.other;

  return (
    <motion.div
      whileHover={{ x: 4 }}
      transition={{ duration: 0.2 }}
      className="bg-white dark:bg-dark-800 rounded-2xl shadow-sm hover:shadow-md dark:shadow-black/20 border border-gray-100 dark:border-dark-700 hover:border-accent/30 transition-all p-5 flex items-start gap-4"
    >
      <div className={`p-3 rounded-lg ${colorClass}`}>
        <Icon size={24} />
      </div>

      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-gray-900 dark:text-white truncate">{resource.title}</h3>
        {resource.description && (
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-2">{resource.description}</p>
        )}
        <div className="flex items-center gap-3 mt-2 text-xs text-gray-400 dark:text-gray-500">
          <span className="capitalize">{resource.category}</span>
          <span>&middot;</span>
          <span>{resource.uploadedBy}</span>
        </div>
      </div>

      <a
        href={resource.fileUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="shrink-0 p-2 text-accent hover:bg-accent/10 rounded-lg transition-colors"
        title="Download"
      >
        <FaDownload size={16} />
      </a>
    </motion.div>
  );
}
