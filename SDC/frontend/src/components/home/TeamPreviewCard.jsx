import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

export default function TeamPreviewCard({ member, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="group relative"
    >
      <div className="relative bg-white dark:bg-dark-800 rounded-3xl border border-gray-100 dark:border-dark-700 overflow-hidden group-hover:border-accent/30 transition-all group-hover:shadow-xl group-hover:shadow-accent/5">
        {/* Image */}
        <div className="relative h-64 overflow-hidden">
          {member.image ? (
            <img
              src={member.image}
              alt={member.name}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-accent/20 to-purple-500/20 flex items-center justify-center">
              <span className="text-5xl font-black text-accent/40">{member.name.charAt(0)}</span>
            </div>
          )}

          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

          {/* Social / role overlay on hover */}
          <div className="absolute bottom-0 left-0 right-0 p-5 translate-y-8 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-500">
            <p className="text-white/70 text-sm">{member.department} • Year {member.year}</p>
          </div>
        </div>

        {/* Info */}
        <div className="p-5 text-center">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-accent transition-colors">
            {member.name}
          </h3>
          <p className="text-sm text-accent/80 dark:text-accent-light/80 font-medium mt-0.5">{member.role}</p>
        </div>
      </div>
    </motion.div>
  );
}

export function TeamPreviewSection({ members }) {
  if (!members?.length) return null;

  return (
    <div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
        {members.slice(0, 8).map((m, i) => (
          <TeamPreviewCard key={m._id} member={m} index={i} />
        ))}
      </div>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.3 }}
        className="text-center mt-10"
      >
        <Link
          to="/team"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gray-100 dark:bg-dark-700 text-gray-900 dark:text-white font-semibold text-sm hover:bg-accent hover:text-white transition-all"
        >
          Meet the Full Team &rarr;
        </Link>
      </motion.div>
    </div>
  );
}
