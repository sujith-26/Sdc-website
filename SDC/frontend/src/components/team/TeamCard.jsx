import { useState } from 'react';
import { FaLinkedin, FaGithub, FaInstagram } from 'react-icons/fa';
import { motion } from 'framer-motion';

const socialConfig = [
  { key: 'linkedin', icon: FaLinkedin, hoverColor: 'hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-500/10', label: 'LinkedIn' },
  { key: 'github', icon: FaGithub, hoverColor: 'hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-dark-500', label: 'GitHub' },
  { key: 'instagram', icon: FaInstagram, hoverColor: 'hover:text-pink-500 hover:bg-pink-50 dark:hover:bg-pink-500/10', label: 'Instagram' },
];

export default function TeamCard({ member, roleGradient = 'from-accent to-purple-500' }) {
  const [isHovered, setIsHovered] = useState(false);
  const hasSocials = socialConfig.some((s) => member.socialLinks?.[s.key]);

  return (
    <motion.div
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.3 }}
      className="group relative bg-white dark:bg-dark-800 rounded-3xl border border-gray-100 dark:border-dark-700 hover:border-accent/30 p-7 text-center transition-all hover:shadow-xl hover:shadow-accent/5 overflow-hidden"
    >
      {/* Top gradient accent bar */}
      <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${roleGradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />

      {/* Subtle background glow on hover */}
      <div className={`absolute -top-20 left-1/2 -translate-x-1/2 w-40 h-40 bg-gradient-to-br ${roleGradient} rounded-full blur-3xl transition-opacity duration-500 ${isHovered ? 'opacity-[0.07]' : 'opacity-0'}`} />

      {/* Avatar */}
      <div className="relative mx-auto w-28 h-28 mb-5">
        {/* Animated ring */}
        <motion.div
          animate={isHovered ? { rotate: 360 } : { rotate: 0 }}
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
          className={`absolute -inset-1.5 rounded-full bg-gradient-to-tr ${roleGradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
          style={{ mask: 'radial-gradient(farthest-side, transparent calc(100% - 3px), black calc(100% - 3px))' }}
        />
        <div className="relative w-full h-full rounded-full overflow-hidden ring-4 ring-gray-100 dark:ring-dark-600 group-hover:ring-transparent transition-all duration-300">
          {member.image ? (
            <img
              src={member.image}
              alt={member.name}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
          ) : (
            <div className={`w-full h-full bg-gradient-to-br ${roleGradient} flex items-center justify-center text-white text-3xl font-bold`}>
              {member.name.charAt(0)}
            </div>
          )}
        </div>
      </div>

      <h3 className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-accent transition-colors duration-300">
        {member.name}
      </h3>

      <div className="mt-1.5 inline-flex items-center gap-1.5">
        <span className={`w-2 h-2 rounded-full bg-gradient-to-br ${roleGradient}`} />
        <span className="text-sm font-semibold text-accent dark:text-accent-light">{member.role}</span>
      </div>

      <p className="text-gray-400 dark:text-gray-500 text-sm mt-1.5">
        {member.department} · Year {member.year}
      </p>

      {/* Social links */}
      {hasSocials && (
        <motion.div
          initial={false}
          animate={isHovered ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
          transition={{ duration: 0.3 }}
          className="flex justify-center gap-2 mt-5"
        >
          {socialConfig.map(({ key, icon: Icon, hoverColor, label }) =>
            member.socialLinks?.[key] ? (
              <motion.a
                key={key}
                whileHover={{ y: -3, scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                href={member.socialLinks[key]}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className={`w-9 h-9 rounded-xl bg-gray-50 dark:bg-dark-700 flex items-center justify-center text-gray-400 transition-all duration-200 ${hoverColor}`}
              >
                <Icon size={14} />
              </motion.a>
            ) : null
          )}
        </motion.div>
      )}
    </motion.div>
  );
}
