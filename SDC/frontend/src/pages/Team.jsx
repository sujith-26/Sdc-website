import { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import TeamCard from '../components/team/TeamCard';
import Loader from '../components/common/Loader';
import ErrorAlert from '../components/common/ErrorAlert';
import PageHero from '../components/ui/PageHero';
import StatGrid from '../components/ui/StatGrid';
import FilterPills from '../components/ui/FilterPills';
import EmptyState from '../components/ui/EmptyState';
import { FaUsers, FaUserTie, FaUserGraduate, FaChalkboardTeacher } from 'react-icons/fa';

const roleIcons = {
  'Faculty Advisor': '🎓',
  'President': '👑',
  'Vice President': '⭐',
  'Secretary': '📋',
  'Treasurer': '💰',
  'Lead': '🚀',
  'Member': '🤝',
};

const roleGradients = {
  'Faculty Advisor': 'from-amber-500 to-orange-500',
  'President': 'from-yellow-500 to-amber-500',
  'Vice President': 'from-purple-500 to-violet-500',
  'Secretary': 'from-blue-500 to-cyan-500',
  'Treasurer': 'from-green-500 to-emerald-500',
  'Lead': 'from-accent to-purple-500',
  'Member': 'from-pink-500 to-rose-500',
};

export default function Team() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');

  const fetchMembers = () => {
    setLoading(true);
    setError(false);
    api
      .get('/team')
      .then((res) => setMembers(res.data.data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchMembers(); }, []);

  const grouped = useMemo(() => members.reduce((acc, m) => {
    const key = m.role || 'Member';
    if (!acc[key]) acc[key] = [];
    acc[key].push(m);
    return acc;
  }, {}), [members]);

  const roleOrder = ['Faculty Advisor', 'President', 'Vice President', 'Secretary', 'Treasurer', 'Lead', 'Member'];
  const sortedRoles = useMemo(() => Object.keys(grouped).sort(
    (a, b) => (roleOrder.indexOf(a) === -1 ? 99 : roleOrder.indexOf(a)) - (roleOrder.indexOf(b) === -1 ? 99 : roleOrder.indexOf(b))
  ), [grouped]);

  const filteredRoles = activeFilter === 'all' ? sortedRoles : sortedRoles.filter((r) => r === activeFilter);

  // Stats
  const stats = useMemo(() => [
    { icon: FaUsers, label: 'Total Members', value: members.length, color: 'from-accent to-purple-500' },
    { icon: FaUserTie, label: 'Leadership', value: members.filter((m) => ['President', 'Vice President', 'Secretary', 'Treasurer'].includes(m.role)).length, color: 'from-amber-500 to-orange-500' },
    { icon: FaChalkboardTeacher, label: 'Advisors', value: members.filter((m) => m.role === 'Faculty Advisor').length, color: 'from-green-500 to-emerald-500' },
    { icon: FaUserGraduate, label: 'Departments', value: [...new Set(members.map((m) => m.department))].length, color: 'from-blue-500 to-cyan-500' },
  ], [members]);

  return (
    <section className="page-section">
      <PageHero
        badge="The People Behind SDC"
        title="Our Team"
        subtitle="Meet the passionate individuals who drive the Self Development Club forward."
      />

      <div className="page-container">
        {/* Stat cards */}
        <StatGrid items={stats} />

        {/* Role filter pills */}
        {sortedRoles.length > 1 && (
          <FilterPills
            items={[
              { key: 'all', label: 'Everyone', count: members.length },
              ...sortedRoles.map((role) => ({
                key: role,
                label: `${role}${role !== 'Faculty Advisor' ? 's' : 's'}`,
                icon: roleIcons[role] || '👤',
                count: grouped[role].length,
              })),
            ]}
            active={activeFilter}
            onChange={setActiveFilter}
            className="justify-center mb-12"
          />
        )}

        {loading ? (
          <Loader />
        ) : error ? (
          <ErrorAlert onRetry={fetchMembers} />
        ) : members.length === 0 ? (
          <EmptyState icon="👥" title="No team members yet." />
        ) : (
          <AnimatePresence mode="popLayout">
            {filteredRoles.map((role) => (
              <motion.div
                key={role}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                layout
                className="mb-16"
              >
                {/* Role section header */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  className="flex items-center gap-4 mb-8"
                >
                  <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${roleGradients[role] || 'from-gray-500 to-gray-600'} flex items-center justify-center shadow-lg text-lg`}>
                    {roleIcons[role] || '👤'}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                      {role}{role !== 'Faculty Advisor' ? 's' : 's'}
                    </h2>
                    <p className="text-xs text-gray-400 dark:text-gray-500">
                      {grouped[role].length} member{grouped[role].length !== 1 && 's'}
                    </p>
                  </div>
                  <div className="flex-1 h-px bg-gradient-to-r from-gray-200 dark:from-dark-600 to-transparent" />
                </motion.div>

                {/* Members grid */}
                <div className={`grid gap-6 ${
                  grouped[role].length === 1
                    ? 'grid-cols-1 max-w-sm mx-auto'
                    : grouped[role].length <= 2
                      ? 'grid-cols-1 sm:grid-cols-2 max-w-2xl mx-auto'
                      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
                }`}>
                  {grouped[role].map((member, i) => (
                    <motion.div
                      key={member._id}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.08 }}
                    >
                      <TeamCard member={member} roleGradient={roleGradients[role]} />
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
    </section>
  );
}
