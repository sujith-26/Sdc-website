import { useEffect, useState } from 'react';
import api from '../../api/axios';
import StatsCard from '../../components/admin/StatsCard';
import {
  FaCalendarAlt,
  FaUsers,
  FaImages,
  FaBlog,
  FaBook,
  FaClipboardList,
  FaEnvelope,
  FaBolt,
  FaBullhorn,
} from 'react-icons/fa';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';

const COLORS = ['#6366f1', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

const ChartCard = ({ title, children }) => (
  <div className="bg-white dark:bg-dark-800 rounded-2xl border border-gray-100 dark:border-dark-700 p-5">
    <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">{title}</h3>
    {children}
  </div>
);

const ActivityCard = ({ title, items, emptyText, renderItem }) => (
  <div className="bg-white dark:bg-dark-800 rounded-2xl border border-gray-100 dark:border-dark-700 p-5">
    <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">{title}</h3>
    <div className="space-y-2.5">
      {items.length === 0 ? (
        <p className="text-xs text-gray-400 dark:text-gray-500">{emptyText}</p>
      ) : (
        items.map(renderItem)
      )}
    </div>
  </div>
);

const chartTooltipStyle = {
  contentStyle: {
    backgroundColor: 'var(--color-dark-800, #fff)',
    border: '1px solid var(--color-dark-700, #e5e7eb)',
    borderRadius: '8px',
    fontSize: '12px',
    color: '#d1d5db',
  },
};

export default function Dashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/analytics').then((res) => setData(res.data.data)).catch(() => {});
  }, []);

  if (!data)
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent" />
      </div>
    );

  const { counts, eventsByCategory, regsByDept, monthlyRegs, monthlyEvents, recentEvents, recentRegs, recentMessages } = data;

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatsCard title="Total Events" value={counts.events} icon={FaCalendarAlt} color="indigo" />
        <StatsCard title="Active Events" value={counts.activeEvents} icon={FaBolt} color="green" />
        <StatsCard title="Team Members" value={counts.team} icon={FaUsers} color="blue" />
        <StatsCard title="Gallery" value={counts.gallery} icon={FaImages} color="purple" />
        <StatsCard title="Blog Posts" value={counts.blog} icon={FaBlog} color="cyan" />
        <StatsCard title="Resources" value={counts.resources} icon={FaBook} color="amber" />
        <StatsCard title="Registrations" value={counts.registrations} icon={FaClipboardList} color="pink" />
        <StatsCard title="Unread Messages" value={counts.unreadMessages} icon={FaEnvelope} color="red" />
        <StatsCard title="Announcements" value={counts.announcements} icon={FaBullhorn} color="amber" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Monthly Registrations (12 months)">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={monthlyRegs}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" strokeOpacity={0.3} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <Tooltip {...chartTooltipStyle} />
              <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Monthly Events (12 months)">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={monthlyEvents}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" strokeOpacity={0.3} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <Tooltip {...chartTooltipStyle} />
              <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Events by Category">
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={eventsByCategory} dataKey="count" nameKey="_id" cx="50%" cy="50%" outerRadius={90} label={({ _id, count }) => `${_id} (${count})`}>
                {eventsByCategory.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip {...chartTooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Registrations by Department">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={regsByDept} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" strokeOpacity={0.3} />
              <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis dataKey="_id" type="category" width={80} tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <Tooltip {...chartTooltipStyle} />
              <Bar dataKey="count" fill="#f59e0b" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ActivityCard
          title="Recent Events"
          items={recentEvents}
          emptyText="No events"
          renderItem={(ev) => (
            <div key={ev._id} className="flex items-center justify-between text-sm">
              <span className="text-gray-700 dark:text-gray-300 truncate flex-1">{ev.title}</span>
              <span className="text-xs text-gray-400 dark:text-gray-500 ml-2 shrink-0">
                {new Date(ev.date).toLocaleDateString('en-IN')}
              </span>
            </div>
          )}
        />
        <ActivityCard
          title="Recent Registrations"
          items={recentRegs}
          emptyText="No registrations"
          renderItem={(r) => (
            <div key={r._id} className="flex items-center justify-between text-sm">
              <span className="text-gray-700 dark:text-gray-300 truncate flex-1">{r.studentName}</span>
              <span className="text-xs text-gray-400 dark:text-gray-500 ml-2 shrink-0">
                {new Date(r.createdAt).toLocaleDateString('en-IN')}
              </span>
            </div>
          )}
        />
        <ActivityCard
          title="Recent Messages"
          items={recentMessages}
          emptyText="No messages"
          renderItem={(m) => (
            <div key={m._id} className="flex items-center justify-between text-sm">
              <div className="truncate flex-1">
                <span className={`${m.isRead ? 'text-gray-700 dark:text-gray-300' : 'text-gray-900 dark:text-white font-medium'}`}>{m.name}</span>
                <span className="text-xs text-gray-400 dark:text-gray-500 ml-1">– {m.subject}</span>
              </div>
            </div>
          )}
        />
      </div>
    </div>
  );
}
