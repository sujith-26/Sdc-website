import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaInstagram, FaLinkedin, FaGithub, FaEnvelope, FaHeart } from 'react-icons/fa';
import { motion } from 'framer-motion';
import api from '../../api/axios';

export default function Footer() {
  const [socialLinks, setSocialLinks] = useState({});

  useEffect(() => {
    // Cache in sessionStorage to avoid re-fetching on every navigation
    const cached = sessionStorage.getItem('footer-social');
    if (cached) {
      try { setSocialLinks(JSON.parse(cached)); return; } catch { /* ignore */ }
    }
    api.get('/club-info').then((res) => {
      const links = res.data.data?.socialLinks || {};
      setSocialLinks(links);
      sessionStorage.setItem('footer-social', JSON.stringify(links));
    }).catch(() => {});
  }, []);

  const year = new Date().getFullYear();

  return (
    <footer className="bg-gray-950 dark:bg-dark-800 text-gray-400 border-t border-gray-800/60 dark:border-dark-700">
      {/* Top gradient accent line */}
      <div className="h-px bg-gradient-to-r from-transparent via-accent/40 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8">
          {/* Brand — wider column */}
          <div className="md:col-span-4">
            <h3 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-accent to-purple-400 bg-clip-text text-transparent mb-3">
              SDC
            </h3>
            <p className="text-sm leading-relaxed text-gray-500 max-w-xs">
              Self Development Club — empowering students through workshops,
              seminars, and collaborative learning experiences.
            </p>
            {/* Social icons */}
            <div className="flex gap-2.5 mt-6">
              {[
                { icon: FaInstagram, label: 'Instagram', href: socialLinks.instagram },
                { icon: FaLinkedin, label: 'LinkedIn', href: socialLinks.linkedin },
                { icon: FaGithub, label: 'GitHub', href: socialLinks.github },
                { icon: FaEnvelope, label: 'Email', href: socialLinks.email ? `mailto:${socialLinks.email}` : '' },
              ].filter((s) => s.href).map(({ icon: Icon, label, href }) => (
                <motion.a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.9 }}
                  className="w-10 h-10 rounded-xl bg-white/[0.06] flex items-center justify-center text-gray-500 hover:text-white hover:bg-accent/80 transition-all duration-300"
                >
                  <Icon size={16} />
                </motion.a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3 md:col-start-6">
            <h4 className="text-white font-semibold mb-5 text-xs uppercase tracking-widest">Explore</h4>
            <ul className="space-y-3 text-sm">
              {[
                ['/events', 'Events'],
                ['/team', 'Our Team'],
                ['/gallery', 'Gallery'],
                ['/timeline', 'Timeline'],
              ].map(([to, label]) => (
                <li key={to}>
                  <Link
                    to={to}
                    className="hover:text-white transition-colors inline-flex items-center gap-1.5 group"
                  >
                    <span className="w-0 group-hover:w-2 h-px bg-accent transition-all duration-300" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div className="md:col-span-3">
            <h4 className="text-white font-semibold mb-5 text-xs uppercase tracking-widest">Resources</h4>
            <ul className="space-y-3 text-sm">
              {[
                ['/blog', 'Blog'],
                ['/resources', 'Learning Hub'],
                ['/contact', 'Contact Us'],
                ['/calendar', 'Calendar'],
              ].map(([to, label]) => (
                <li key={to}>
                  <Link
                    to={to}
                    className="hover:text-white transition-colors inline-flex items-center gap-1.5 group"
                  >
                    <span className="w-0 group-hover:w-2 h-px bg-accent transition-all duration-300" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/[0.06] mt-14 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500">
          <p className="flex items-center gap-1">
            &copy; {year} Self Development Club. Built with <FaHeart className="text-red-500 inline" size={10} /> by SDC Team
          </p>
          <p className="text-gray-600">
            All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
