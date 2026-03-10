import { useEffect, useState } from 'react';
import api from '../../api/axios';
import useTableControls from '../../hooks/useTableControls';
import { SearchBar, SortHeader, Pagination, BulkActions, SelectCheckbox } from '../../components/admin/TableControls';
import { inputCls } from '../../utils/formStyles';

const emptyEvent = {
  title: '', description: '', date: '', time: '', venue: '',
  category: 'workshop', isActive: true, registrationOpen: true, registrationDeadline: '',
};

export default function ManageEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyEvent);
  const [image, setImage] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const table = useTableControls(events, {
    defaultSort: 'date', defaultOrder: 'desc', pageSize: 10,
    searchFields: ['title', 'venue', 'category'],
  });

  const fetchEvents = () => {
    api.get('/events').then((res) => setEvents(res.data.data)).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { fetchEvents(); }, []);

  const openCreate = () => { setEditing(null); setForm(emptyEvent); setImage(null); setShowModal(true); };

  const openEdit = (ev) => {
    setEditing(ev._id);
    setForm({ title: ev.title, description: ev.description, date: ev.date?.slice(0, 10) || '', time: ev.time, venue: ev.venue, category: ev.category, isActive: ev.isActive, registrationOpen: ev.registrationOpen, registrationDeadline: ev.registrationDeadline?.slice(0, 10) || '' });
    setImage(null); setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSubmitting(true);
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (image) fd.append('image', image);
    try {
      if (editing) await api.put(`/events/${editing}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      else await api.post('/events', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setShowModal(false); fetchEvents();
    } catch { /* handled by interceptor */ } finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => { if (!window.confirm('Delete this event?')) return; await api.delete(`/events/${id}`); fetchEvents(); };

  const handleToggleFeatured = async (id) => { await api.put(`/events/${id}/feature`); fetchEvents(); };

  const handleBulkDelete = async () => {
    if (!window.confirm(`Delete ${table.selected.length} events?`)) return;
    await api.post('/events/bulk-delete', { ids: table.selected });
    table.clearSelection(); fetchEvents();
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <SearchBar value={table.search} onChange={table.setSearch} placeholder="Search events..." />
          <button onClick={openCreate} className="bg-accent text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-accent-dark transition-colors whitespace-nowrap">+ Add Event</button>
        </div>
      </div>

      <BulkActions selected={table.selected} onDelete={handleBulkDelete} clearSelection={table.clearSelection} />

      {loading ? (
        <div className="flex items-center justify-center h-40"><div className="animate-spin rounded-full h-7 w-7 border-b-2 border-accent" /></div>
      ) : table.paginated.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400 py-8 text-center">No events found.</p>
      ) : (
        <div className="bg-white dark:bg-dark-800 rounded-2xl border border-gray-100 dark:border-dark-700 overflow-x-auto mt-4">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 dark:bg-dark-700 text-gray-500 dark:text-gray-400 uppercase text-xs">
              <tr>
                <th className="px-4 py-3 w-8">
                  <SelectCheckbox checked={table.paginated.length > 0 && table.paginated.every((ev) => table.selected.includes(ev._id))} onChange={table.toggleSelectAll} />
                </th>
                <SortHeader label="Title" field="title" sortField={table.sortField} sortOrder={table.sortOrder} onSort={table.toggleSort} />
                <SortHeader label="Date" field="date" sortField={table.sortField} sortOrder={table.sortOrder} onSort={table.toggleSort} />
                <SortHeader label="Category" field="category" sortField={table.sortField} sortOrder={table.sortOrder} onSort={table.toggleSort} />
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Featured</th>
                <th className="px-4 py-3">Reg.</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-dark-700">
              {table.paginated.map((ev) => (
                <tr key={ev._id} className="hover:bg-gray-50 dark:hover:bg-dark-700/50 transition-colors">
                  <td className="px-4 py-3"><SelectCheckbox checked={table.selected.includes(ev._id)} onChange={() => table.toggleSelect(ev._id)} /></td>
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{ev.title}</td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{new Date(ev.date).toLocaleDateString('en-IN')}</td>
                  <td className="px-4 py-3"><span className="capitalize bg-accent/10 text-accent dark:text-accent-light px-2 py-0.5 rounded text-xs">{ev.category}</span></td>
                  <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded text-xs font-medium ${ev.isActive ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' : 'bg-gray-100 dark:bg-dark-600 text-gray-500 dark:text-gray-400'}`}>{ev.isActive ? 'Active' : 'Inactive'}</span></td>
                  <td className="px-4 py-3">
                    <button onClick={() => handleToggleFeatured(ev._id)} className={`px-2 py-0.5 rounded text-xs font-medium transition-colors ${ev.isFeatured ? 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400' : 'bg-gray-100 dark:bg-dark-600 text-gray-400 dark:text-gray-500'}`} title={ev.isFeatured ? 'Click to un-feature' : 'Click to feature'}>
                      {ev.isFeatured ? '★ Featured' : '☆'}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{ev.registrationOpen ? 'Open' : 'Closed'}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button onClick={() => openEdit(ev)} className="text-accent hover:text-accent-dark dark:hover:text-accent-light text-xs font-medium">Edit</button>
                    <button onClick={() => handleDelete(ev._id)} className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 text-xs font-medium">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={table.page} totalPages={table.totalPages} setPage={table.setPage} totalFiltered={table.totalFiltered} />
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-dark-800 rounded-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto p-6 border border-gray-200 dark:border-dark-700 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{editing ? 'Edit Event' : 'Add Event'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 text-xl">&times;</button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Title" required className={inputCls} />
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description" rows={3} required className={`${inputCls} resize-none`} />
              <div className="grid grid-cols-2 gap-3">
                <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required className={inputCls} />
                <input value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} placeholder="Time (e.g. 10:00 AM)" required className={inputCls} />
              </div>
              <input value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} placeholder="Venue" required className={inputCls} />
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputCls}>
                {['workshop', 'seminar', 'competition', 'meetup', 'cultural', 'other'].map((c) => (
                  <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                ))}
              </select>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="rounded border-gray-300 dark:border-dark-500 dark:bg-dark-700" /> Active
                </label>
                <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <input type="checkbox" checked={form.registrationOpen} onChange={(e) => setForm({ ...form, registrationOpen: e.target.checked })} className="rounded border-gray-300 dark:border-dark-500 dark:bg-dark-700" /> Registration Open
                </label>
              </div>
              <div>
                <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">Registration Deadline (optional)</label>
                <input type="date" value={form.registrationDeadline} onChange={(e) => setForm({ ...form, registrationDeadline: e.target.value })} className={inputCls} />
              </div>
              <div>
                <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">Image</label>
                <input type="file" accept="image/*" onChange={(e) => setImage(e.target.files[0])} className="text-sm text-gray-600 dark:text-gray-400" />
              </div>
              <button type="submit" disabled={submitting} className="w-full bg-accent text-white py-2.5 rounded-xl text-sm font-medium hover:bg-accent-dark disabled:opacity-50 transition-colors">
                {submitting ? 'Saving...' : editing ? 'Update Event' : 'Create Event'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
