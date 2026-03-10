// App-wide constants: API base URL, route paths, etc.
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const ROUTES = {
  HOME: '/',
  EVENTS: '/events',
  EVENT_DETAILS: '/events/:id',
  EVENT_HISTORY: '/event-history',
  TEAM: '/team',
  GALLERY: '/gallery',
  BLOG: '/blog',
  BLOG_POST: '/blog/:id',
  RESOURCES: '/resources',
  CONTACT: '/contact',
  LOGIN: '/admin/login',
  ADMIN_DASHBOARD: '/admin',
  ADMIN_EVENTS: '/admin/events',
  ADMIN_TEAM: '/admin/team',
  ADMIN_GALLERY: '/admin/gallery',
  ADMIN_BLOG: '/admin/blog',
  ADMIN_RESOURCES: '/admin/resources',
  ADMIN_REGISTRATIONS: '/admin/registrations',
  ADMIN_MESSAGES: '/admin/messages',
};
