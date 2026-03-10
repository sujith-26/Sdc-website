import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import AnnouncementBanner from '../components/common/AnnouncementBanner';
import MaintenanceScreen from '../components/common/MaintenanceScreen';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import api from '../api/axios';

export default function MainLayout() {
  const location = useLocation();
  const [maintenance, setMaintenance] = useState(null);

  useEffect(() => {
    api.get('/settings/maintenance')
      .then((res) => setMaintenance(res.data.data))
      .catch(() => setMaintenance(null));
  }, []);

  if (maintenance?.enabled) {
    return <MaintenanceScreen message={maintenance.message} />;
  }

  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-dark-900 transition-colors">
      <AnnouncementBanner />
      <Navbar />
      <main id="main-content" className="flex-1" role="main">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15, ease: 'easeInOut' }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  );
}
