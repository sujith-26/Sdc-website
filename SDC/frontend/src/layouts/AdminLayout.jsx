import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/admin/Sidebar';
import { HiMenu, HiSearch, HiBell } from 'react-icons/hi';
import { useAuth } from '../hooks/useAuth';

const PAGE_TITLES = {
  '/admin': 'Dashboard',
  '/admin/events': 'Manage Events',
  '/admin/team': 'Manage Team',
  '/admin/gallery': 'Manage Gallery',
  '/admin/blog': 'Manage Blog',
  '/admin/resources': 'Manage Resources',
  '/admin/registrations': 'Registrations',
  '/admin/messages': 'Messages',
  '/admin/club-info': 'Club Information',
  '/admin/users': 'Manage Users',
  '/admin/profile': 'Profile',
  '/admin/announcements': 'Manage Announcements',
  '/admin/settings': 'Settings',
};

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();
  const location = useLocation();
  const pageTitle = PAGE_TITLES[location.pathname] || 'Admin';

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-dark-900 transition-colors">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-40 w-64 transform transition-transform lg:relative lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <Sidebar onClose={() => setSidebarOpen(false)} />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex items-center justify-between gap-4 px-4 sm:px-6 py-3 bg-white/80 dark:bg-dark-800/80 backdrop-blur-md border-b border-gray-200 dark:border-dark-700">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-700"
              aria-label="Open menu"
            >
              <HiMenu size={20} />
            </button>
            <div>
              <h1 className="text-lg font-semibold text-gray-900 dark:text-white leading-tight">{pageTitle}</h1>
              <p className="text-xs text-gray-400 dark:text-gray-500 hidden sm:block">SDC Admin Panel</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden md:flex items-center gap-2 bg-gray-100 dark:bg-dark-700 rounded-lg px-3 py-1.5">
              <HiSearch className="text-gray-400 dark:text-gray-500" size={16} />
              <input
                type="text"
                placeholder="Search..."
                className="bg-transparent border-none outline-none text-sm text-gray-700 dark:text-gray-200 placeholder:text-gray-400 dark:placeholder:text-gray-500 w-40"
              />
            </div>
            <button className="relative p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-700">
              <HiBell size={18} />
            </button>
            <div className="flex items-center gap-2 pl-2 border-l border-gray-200 dark:border-dark-600 ml-1">
              <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center text-accent font-bold text-sm">
                {user?.name?.charAt(0)?.toUpperCase() || 'A'}
              </div>
              <span className="hidden sm:block text-sm font-medium text-gray-700 dark:text-gray-200">{user?.name || 'Admin'}</span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
