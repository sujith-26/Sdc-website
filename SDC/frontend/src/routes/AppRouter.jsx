import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import AdminLayout from '../layouts/AdminLayout';
import ProtectedRoute from './ProtectedRoute';
import Loader from '../components/common/Loader';

// Public pages (lazy)
const Home = lazy(() => import('../pages/Home'));
const Events = lazy(() => import('../pages/Events'));
const EventDetails = lazy(() => import('../pages/EventDetails'));
const EventHistory = lazy(() => import('../pages/EventHistory'));
const TimelinePage = lazy(() => import('../pages/TimelinePage'));
const EventCalendar = lazy(() => import('../pages/EventCalendar'));

const Team = lazy(() => import('../pages/Team'));
const Gallery = lazy(() => import('../pages/Gallery'));
const Blog = lazy(() => import('../pages/Blog'));
const BlogPost = lazy(() => import('../pages/BlogPost'));
const Resources = lazy(() => import('../pages/Resources'));
const Contact = lazy(() => import('../pages/Contact'));
const Login = lazy(() => import('../pages/Login'));
const NotFound = lazy(() => import('../pages/NotFound'));

// Admin pages (lazy)
const Dashboard = lazy(() => import('../pages/admin/Dashboard'));
const ManageEvents = lazy(() => import('../pages/admin/ManageEvents'));
const ManageTeam = lazy(() => import('../pages/admin/ManageTeam'));
const ManageGallery = lazy(() => import('../pages/admin/ManageGallery'));
const ManageBlog = lazy(() => import('../pages/admin/ManageBlog'));
const ManageResources = lazy(() => import('../pages/admin/ManageResources'));
const Registrations = lazy(() => import('../pages/admin/Registrations'));
const Messages = lazy(() => import('../pages/admin/Messages'));
const ManageClubInfo = lazy(() => import('../pages/admin/ManageClubInfo'));
const ManageUsers = lazy(() => import('../pages/admin/ManageUsers'));
const Profile = lazy(() => import('../pages/admin/Profile'));
const ManageAnnouncements = lazy(() => import('../pages/admin/ManageAnnouncements'));
const AdminSettings = lazy(() => import('../pages/admin/AdminSettings'));

export default function AppRouter() {
  return (
    <Suspense fallback={<Loader />}>
      <Routes>
        {/* Public routes */}
        <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/events" element={<Events />} />
        <Route path="/events/:id" element={<EventDetails />} />
        <Route path="/event-history" element={<EventHistory />} />
        <Route path="/timeline" element={<TimelinePage />} />
        <Route path="/calendar" element={<EventCalendar />} />

        <Route path="/team" element={<Team />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:id" element={<BlogPost />} />
        <Route path="/resources" element={<Resources />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Auth */}
      <Route path="/admin/login" element={<Login />} />

      {/* Admin routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="events" element={<ManageEvents />} />
        <Route path="team" element={<ManageTeam />} />
        <Route path="gallery" element={<ManageGallery />} />
        <Route path="blog" element={<ManageBlog />} />
        <Route path="resources" element={<ManageResources />} />
        <Route path="registrations" element={<Registrations />} />
        <Route path="messages" element={<Messages />} />
        <Route path="club-info" element={<ManageClubInfo />} />
        <Route path="users" element={<ManageUsers />} />
        <Route path="profile" element={<Profile />} />
        <Route path="announcements" element={<ManageAnnouncements />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>
    </Routes>
    </Suspense>
  );
}
