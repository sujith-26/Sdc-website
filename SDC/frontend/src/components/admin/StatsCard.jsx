const COLORS = {
  indigo: { bg: 'bg-gradient-to-br from-indigo-500 to-indigo-600', text: 'text-white' },
  green: { bg: 'bg-gradient-to-br from-emerald-500 to-emerald-600', text: 'text-white' },
  amber: { bg: 'bg-gradient-to-br from-amber-500 to-amber-600', text: 'text-white' },
  red: { bg: 'bg-gradient-to-br from-red-500 to-red-600', text: 'text-white' },
  blue: { bg: 'bg-gradient-to-br from-blue-500 to-blue-600', text: 'text-white' },
  purple: { bg: 'bg-gradient-to-br from-purple-500 to-purple-600', text: 'text-white' },
  pink: { bg: 'bg-gradient-to-br from-pink-500 to-pink-600', text: 'text-white' },
  cyan: { bg: 'bg-gradient-to-br from-cyan-500 to-cyan-600', text: 'text-white' },
};

export default function StatsCard({ title, value, icon: Icon, color = 'indigo' }) {
  const c = COLORS[color] || COLORS.indigo;
  return (
    <div className="bg-white dark:bg-dark-800 rounded-2xl p-5 border border-gray-100 dark:border-dark-700 hover:shadow-md dark:hover:shadow-black/20 transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">{title}</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{value ?? 0}</p>
        </div>
        {Icon && (
          <div className={`w-11 h-11 rounded-xl ${c.bg} flex items-center justify-center shadow-lg`}>
            <Icon className={`text-base ${c.text}`} />
          </div>
        )}
      </div>
    </div>
  );
}
