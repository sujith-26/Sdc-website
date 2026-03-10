import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { FaFileDownload } from 'react-icons/fa';
import useTableControls from '../../hooks/useTableControls';
import { SearchBar, SortHeader, Pagination, BulkActions, SelectCheckbox } from '../../components/admin/TableControls';
import { inputCls } from '../../utils/formStyles';

export default function Registrations() {
  const [registrations, setRegistrations] = useState([]);
  const [events, setEvents] = useState([]);
  const [counts, setCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [filterEvent, setFilterEvent] = useState('all');

  const fetchData = () => {
    Promise.all([
      api.get('/registrations'),
      api.get('/events'),
      api.get('/registrations/counts'),
    ])
      .then(([rRes, eRes, cRes]) => {
        setRegistrations(rRes.data.data);
        setEvents(eRes.data.data);
        setCounts(cRes.data.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Pre-filter by event before passing to table controls
  const eventFiltered =
    filterEvent === 'all'
      ? registrations
      : registrations.filter((r) => (r.event?._id || r.event) === filterEvent);

  const table = useTableControls(eventFiltered, {
    defaultSort: 'createdAt',
    defaultOrder: 'desc',
    pageSize: 15,
    searchFields: ['studentName', 'email', 'phone', 'department', 'event.title'],
  });

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this registration?')) return;
    await api.delete(`/registrations/${id}`);
    fetchData();
  };

  const handleBulkDelete = async () => {
    if (!window.confirm(`Delete ${table.selected.length} registrations?`)) return;
    await api.post('/registrations/bulk-delete', { ids: table.selected });
    table.clearSelection();
    fetchData();
  };

  const handleExport = () => {
    const params = filterEvent !== 'all' ? `?event=${filterEvent}` : '';
    const token = localStorage.getItem('token');
    const link = document.createElement('a');
    link.href = `${api.defaults.baseURL}/registrations/export${params}`;
    fetch(link.href, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.blob())
      .then((blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'registrations.csv';
        a.click();
        window.URL.revokeObjectURL(url);
      });
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <SearchBar value={table.search} onChange={table.setSearch} placeholder="Search registrations..." />
          <select
            value={filterEvent}
            onChange={(e) => setFilterEvent(e.target.value)}
            className={inputCls}
          >
            <option value="all">All Events</option>
            {events.map((ev) => (
              <option key={ev._id} value={ev._id}>
                {ev.title} ({counts[ev._id] || 0})
              </option>
            ))}
          </select>
          <button
            onClick={handleExport}
            disabled={eventFiltered.length === 0}
            className="inline-flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 disabled:opacity-50"
          >
            <FaFileDownload size={14} /> Export CSV
          </button>
        </div>
      </div>

      {/* Per-event summary cards */}
      {!loading && events.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 mb-6">
          {events
            .filter((ev) => counts[ev._id])
            .map((ev) => (
              <button
                key={ev._id}
                onClick={() => setFilterEvent(ev._id)}
                className={`text-left p-3 rounded-lg border transition-colors ${
                  filterEvent === ev._id
                    ? 'border-accent bg-accent/5 dark:bg-accent/10'
                    : 'border-gray-200 dark:border-dark-700 bg-white dark:bg-dark-800 hover:bg-gray-50 dark:hover:bg-dark-700/50'
                }`}
              >
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{ev.title}</p>
                <p className="text-2xl font-bold text-accent dark:text-accent-light mt-1">{counts[ev._id]}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">registrations</p>
              </button>
            ))}
        </div>
      )}

      <BulkActions selected={table.selected} onDelete={handleBulkDelete} clearSelection={table.clearSelection} />

      {loading ? (
        <div className="flex items-center justify-center h-40"><div className="animate-spin rounded-full h-7 w-7 border-b-2 border-accent" /></div>
      ) : table.paginated.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400 py-8 text-center">No registrations found.</p>
      ) : (
        <div className="bg-white dark:bg-dark-800 rounded-2xl border border-gray-100 dark:border-dark-700 overflow-x-auto mt-4">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 dark:bg-dark-700 text-gray-500 dark:text-gray-400 uppercase text-xs">
              <tr>
                <th className="px-4 py-3 w-8">
                  <SelectCheckbox checked={table.paginated.length > 0 && table.paginated.every((r) => table.selected.includes(r._id))} onChange={table.toggleSelectAll} />
                </th>
                <SortHeader label="Student" field="studentName" sortField={table.sortField} sortOrder={table.sortOrder} onSort={table.toggleSort} />
                <SortHeader label="Email" field="email" sortField={table.sortField} sortOrder={table.sortOrder} onSort={table.toggleSort} />
                <SortHeader label="Phone" field="phone" sortField={table.sortField} sortOrder={table.sortOrder} onSort={table.toggleSort} />
                <SortHeader label="Dept" field="department" sortField={table.sortField} sortOrder={table.sortOrder} onSort={table.toggleSort} />
                <SortHeader label="Year" field="year" sortField={table.sortField} sortOrder={table.sortOrder} onSort={table.toggleSort} />
                <SortHeader label="Event" field="event.title" sortField={table.sortField} sortOrder={table.sortOrder} onSort={table.toggleSort} />
                <SortHeader label="Registered" field="createdAt" sortField={table.sortField} sortOrder={table.sortOrder} onSort={table.toggleSort} />
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-dark-700">
              {table.paginated.map((r) => (
                <tr key={r._id} className="hover:bg-gray-50 dark:hover:bg-dark-700/50">
                  <td className="px-4 py-3"><SelectCheckbox checked={table.selected.includes(r._id)} onChange={() => table.toggleSelect(r._id)} /></td>
                  <td className="px-4 py-3 font-medium text-gray-900">{r.studentName}</td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{r.email}</td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{r.phone}</td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{r.department}</td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{r.year}</td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{r.event?.title || '—'}</td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{new Date(r.createdAt).toLocaleDateString('en-IN')}</td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => handleDelete(r._id)} className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 dark:text-red-400 dark:hover:text-red-300 text-xs font-medium">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={table.page} totalPages={table.totalPages} setPage={table.setPage} totalFiltered={table.totalFiltered} />
        </div>
      )}
    </div>
  );
}
