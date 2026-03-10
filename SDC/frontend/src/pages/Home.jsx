import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../api/axios';
import Loader from '../components/common/Loader';
import ErrorAlert from '../components/common/ErrorAlert';
import HeroSection from '../components/home/HeroSection';
import AnimatedSectionTitle from '../components/home/AnimatedSectionTitle';
import EventHighlightCard from '../components/home/EventHighlightCard';
import GalleryPreviewGrid from '../components/home/GalleryPreviewGrid';
import StatsCounter from '../components/home/StatsCounter';
import { TeamPreviewSection } from '../components/home/TeamPreviewCard';
import CallToActionBanner from '../components/home/CallToActionBanner';
import FeaturedEventBanner from '../components/home/FeaturedEventBanner';
import {
  FaCalendarAlt,
  FaUsers,
  FaLightbulb,
  FaTrophy,
  FaMicrophone,
  FaArrowRight,
} from 'react-icons/fa';

export default function Home() {
  const [events, setEvents] = useState([]);
  const [clubInfo, setClubInfo] = useState(null);
  const [gallery, setGallery] = useState([]);
  const [team, setTeam] = useState([]);
  const [featuredEvent, setFeaturedEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchData = () => {
    setLoading(true);
    setError(false);
    Promise.all([
      api.get('/events?limit=6'),
      api.get('/club-info'),
      api.get('/gallery?limit=8'),
      api.get('/team?limit=8'),
      api.get('/events/featured'),
    ])
      .then(([evRes, ciRes, galRes, tmRes, featRes]) => {
        const allEvents = evRes.data.data;
        const active = allEvents.filter((e) => e.isActive);
        setEvents(active.length > 0 ? active.slice(0, 6) : allEvents.slice(0, 6));
        setClubInfo(ciRes.data.data);
        setGallery(galRes.data.data.slice(0, 8));
        setTeam(tmRes.data.data.slice(0, 8));
        setFeaturedEvent(featRes.data.data || null);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
  }, []);

  const stats = clubInfo?.stats;
  const statItems = stats
    ? [
        { value: stats.totalEvents, label: 'Events Organized', icon: FaCalendarAlt },
        { value: stats.totalMembers, label: 'Club Members', icon: FaUsers },
        { value: stats.totalGuests, label: 'Guest Speakers', icon: FaMicrophone },
        { value: stats.yearsOfExcellence, label: 'Years of Excellence', icon: FaTrophy },
      ]
    : [];

  return (
    <>
      {/* ─────────────── HERO ─────────────── */}
      <HeroSection clubInfo={clubInfo} />

      {/* ─────────────── FEATURED EVENT COUNTDOWN ─────────────── */}
      {featuredEvent && <FeaturedEventBanner event={featuredEvent} />}

      {/* ─────────────── ABOUT / WHAT WE DO ─────────────── */}
      <section className="py-24 bg-white dark:bg-dark-900 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left – Asymmetric visual accent */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="relative"
            >
              <div className="relative aspect-[4/3] rounded-3xl overflow-hidden">
                {gallery[0] ? (
                  <img src={gallery[0].image} alt="Club activity" loading="lazy" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-accent/20 to-purple-500/20" />
                )}
                {/* Floating accent card */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 }}
                  className="absolute -bottom-6 -right-6 bg-white dark:bg-dark-800 rounded-2xl p-5 shadow-2xl border border-gray-100 dark:border-dark-700"
                >
                  <p className="text-3xl font-black text-accent">{stats?.totalEvents || '50'}+</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Events & Counting</p>
                </motion.div>
              </div>
              {/* Accent blob behind */}
              <div className="absolute -top-10 -left-10 w-40 h-40 bg-accent/10 rounded-full blur-3xl -z-10" />
            </motion.div>

            {/* Right – Text content */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.1 }}
            >
              <AnimatedSectionTitle
                badge="About Us"
                title="What We Do"
                subtitle={
                  clubInfo?.about
                    ? clubInfo.about.length > 250
                      ? clubInfo.about.slice(0, 250) + '...'
                      : clubInfo.about
                    : 'Building a community of learners and leaders who are passionate about personal and professional growth.'
                }
                align="left"
              />

              <div className="space-y-5 mt-2">
                {[
                  {
                    icon: FaCalendarAlt,
                    title: 'Events & Workshops',
                    desc: 'Regular hands-on workshops, hackathons, and expert talks covering trending technologies and soft skills.',
                    color: 'from-blue-500 to-indigo-600',
                  },
                  {
                    icon: FaUsers,
                    title: 'Vibrant Community',
                    desc: 'A peer network where students learn, collaborate, and grow together throughout their college journey.',
                    color: 'from-purple-500 to-pink-500',
                  },
                  {
                    icon: FaLightbulb,
                    title: 'Curated Resources',
                    desc: 'Study materials, recorded sessions, and guides shared freely to help every student succeed.',
                    color: 'from-amber-500 to-orange-500',
                  },
                ].map((item, i) => (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 + i * 0.1 }}
                    className="flex gap-4 items-start group"
                  >
                    <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center text-white flex-shrink-0 shadow-lg group-hover:scale-110 transition-transform`}>
                      <item.icon size={18} />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-white text-base">{item.title}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5 leading-relaxed">{item.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─────────────── STATS / IMPACT ─────────────── */}
      {statItems.length > 0 && (
        <section className="relative py-24 overflow-hidden">
          <div className="absolute inset-0 bg-dark-900" />
          <div className="absolute inset-0 bg-gradient-to-br from-accent/10 via-transparent to-purple-600/10" />
          {/* Dot pattern */}
          <div
            className="absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <AnimatedSectionTitle
              badge="Our Impact"
              title="Numbers That Speak"
              subtitle="Years of dedication to student development have shaped our story."
              light
            />
            <StatsCounter items={statItems} />
          </div>
        </section>
      )}

      {/* ─────────────── UPCOMING EVENTS ─────────────── */}
      <section className="py-24 bg-gray-50 dark:bg-dark-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-14">
            <AnimatedSectionTitle
              badge="What's Happening"
              title="Event Highlights"
              subtitle="Explore our latest workshops, seminars, and meetups."
              align="left"
            />
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
            >
              <Link
                to="/events"
                className="hidden sm:inline-flex items-center gap-2 text-accent hover:text-accent-dark dark:hover:text-accent-light font-semibold text-sm group whitespace-nowrap"
              >
                View All Events <FaArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </motion.div>
          </div>

          {loading ? (
            <Loader />
          ) : error ? (
            <ErrorAlert onRetry={fetchData} />
          ) : events.length === 0 ? (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-gray-500 dark:text-gray-400 text-center py-16"
            >
              No upcoming events right now. Check back soon!
            </motion.p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {events.map((event, i) => (
                <EventHighlightCard key={event._id} event={event} index={i} />
              ))}
            </div>
          )}

          <div className="sm:hidden mt-10 text-center">
            <Link to="/events" className="text-accent font-semibold">
              View All Events &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* ─────────────── GALLERY PREVIEW ─────────────── */}
      {gallery.length > 0 && (
        <section className="py-24 bg-white dark:bg-dark-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <AnimatedSectionTitle
              badge="Moments"
              title="Gallery"
              subtitle="Snapshots from our events, workshops, and celebrations."
            />
            <GalleryPreviewGrid images={gallery} />
          </div>
        </section>
      )}

      {/* ─────────────── TEAM PREVIEW ─────────────── */}
      {team.length > 0 && (
        <section className="py-24 bg-gray-50 dark:bg-dark-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <AnimatedSectionTitle
              badge="Our People"
              title="Meet the Team"
              subtitle="The passionate minds driving the Self Development Club forward."
            />
            <TeamPreviewSection members={team} />
          </div>
        </section>
      )}

      {/* ─────────────── CTA ─────────────── */}
      <CallToActionBanner />
    </>
  );
}
