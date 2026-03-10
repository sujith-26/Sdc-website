import { NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import {
  FaTachometerAlt,
  FaCalendarAlt,
  FaUsers,
  FaImages,
  FaBlog,
  FaBook,
  FaClipboardList,
  FaEnvelope,
  FaInfoCircle,
  FaSignOutAlt,
  FaUserShield,
  FaUserCog,
  FaBullhorn,
  FaCog,
} from 'react-icons/fa';
import { HiX } from 'react-icons/hi';

const navSections = [
  {
    label: 'Overview',
    links: [
      { to: '/admin', icon: FaTachometerAlt, label: 'Dashboard', end: true },
    ],
  },
  {
    label: 'Content',
    links: [
      { to: '/admin/events', icon: FaCalendarAlt, label: 'Events' },
      { to: '/admin/gallery', icon: FaImages, label: 'Gallery' },
      { to: '/admin/blog', icon: FaBlog, label: 'Blog' },
      { to: '/admin/resources', icon: FaBook, label: 'Resources' },
      { to: '/admin/announcements', icon: FaBullhorn, label: 'Announcements' },
    ],
  },
  {
    label: 'People',
    links: [
      { to: '/admin/team', icon: FaUsers, label: 'Team' },
      { to: '/admin/registrations', icon: FaClipboardList, label: 'Registrations' },
      { to: '/admin/messages', icon: FaEnvelope, label: 'Messages' },
    ],
  },
  {
    label: 'Settings',
    links: [
      { to: '/admin/club-info', icon: FaInfoCircle, label: 'Club Info' },
      { to: '/admin/users', icon: FaUserShield, label: 'Users' },
      { to: '/admin/profile', icon: FaUserCog, label: 'Profile' },
      { to: '/admin/settings', icon: FaCog, label: 'Settings' },
    ],
  },
];

export default function Sidebar({ onClose }) {
  const { logout } = useAuth();

  const handleNav = () => {
    if (onClose) onClose();
  };

  return (
    <aside className="w-64 h-full bg-gray-900 dark:bg-dark-800 text-gray-400 flex flex-col border-r border-gray-800 dark:border-dark-700">
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800 dark:border-dark-700">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-purple-600 flex items-center justify-center shadow-lg shadow-accent/25">
            <span className="text-white font-bold text-sm">S</span>
          </div>
          <div>
            <h2 className="text-sm font-bold text-white leading-tight">SDC Admin</h2>
            <p className="text-[10px] text-gray-500">Self Development Club</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="lg:hidden p-1.5 rounded-lg text-gray-500 hover:bg-gray-800 hover:text-white"
        >
          <HiX size={18} />
        </button>
      </div>

      <nav className="flex-1 px-3 py-3 space-y-5 overflow-y-auto">
        {navSections.map((section) => (
          <div key={section.label}>
            <p className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-gray-600">
              {section.label}
            </p>
            <div className="space-y-0.5">
              {section.links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  onClick={handleNav}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-all ${
                      isActive
                        ? 'bg-accent text-white shadow-lg shadow-accent/20'
                        : 'hover:bg-white/5 hover:text-white'
                    }`
                  }
                >
                  <link.icon size={15} />
                  {link.label}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="px-3 py-3 border-t border-gray-800 dark:border-dark-700">
        <button
          onClick={logout}
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium hover:bg-red-500/10 hover:text-red-400 w-full transition-colors"
        >
          <FaSignOutAlt size={15} />
          Logout
        </button>
      </div>
    </aside>
  );
}
