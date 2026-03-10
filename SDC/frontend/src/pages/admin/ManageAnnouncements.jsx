import { useEffect, useState } from 'react';
import api from '../../api/axios';
import useTableControls from '../../hooks/useTableControls';
import { SearchBar, SortHeader, Pagination, BulkActions, SelectCheckbox } from '../../components/admin/TableControls';
import { useToast } from '../../hooks/useToast';
import { inputCls } from '../../utils/formStyles';

const emptyAnnouncement = { title: '', description: '', priority: 'medium', isActive: true, expiryDate: '', isPinned: false };

const PRIORITY_BADGE = {
  urgent: 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400',
  high: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400',
  medium: 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400',
  low: 'bg-gray-100 text-gray-600 dark:bg-gray-500/20 dark:text-gray-400',
};

export default function ManageAnnouncements() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyAnnouncement);
  const [submitting, setSubmitting] = useState(false);
  const toast = useToast();

  const table = useTableControls(items, {
    defaultSort: 'createdAt', defaultOrder: 'desc', pageSize: 10,
    searchFields: ['title', 'description'],
  });

  const fetchItems = () => {
    api.get('/announcements?all=true').then((res) => setItems(res.data.data)).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { fetchItems(); }, []);

  const openCreate = () => { setEditing(null); setForm(emptyAnnouncement); setShowModal(true); };
  const openEdit = (item) => {
    setEditing(item._id);
    setForm({ title: item.title, description: item.description, priority: item.priority, isActive: item.isActive, expiryDate: item.expiryDate?.slice(0, 10) || '', isPinned: item.isPinned });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSubmitting(true);
    try {
      if (editing) await api.put(`/announcements/${editing}`, form);
      else await api.post('/announcements', form);
      toast.success(editing ? 'Announcement updated' : 'Announcement created');
      setShowModal(false); fetchItems();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this announcement?')) return;
    await api.delete(`/announcements/${id}`);
    toast.success('Announcement deleted');
    fetchItems();
  };

  const handleBulkDelete = async () => {
    if (!window.confirm(`Delete ${table.selected.length} announcements?`)) return;
    await api.post('/announcements/bulk-delete', { ids: table.selected });
    toast.success(`${table.selected.length} announcements deleted`);
    table.clearSelection(); fetchItems();
  };

  const change = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <SearchBar value={table.search} onChange={table.setSearch} placeholder="Search announcements..." />
        <button onClick={openCreate} className="bg-accent text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-accent-dark transition-colors whitespace-nowrap">+ Add Announcement</button>
      </div>

      <BulkActions selected={table.selected} onDelete={handleBulkDelete} clearSelection={table.clearSelection} />

      {loading ? (
        <div className="flex items-center justify-center h-40"><div className="animate-spin rounded-full h-7 w-7 border-b-2 border-accent" /></div>
      ) : table.paginated.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400 py-8 text-center">No announcements found.</p>
      ) : (
        <div className="bg-white dark:bg-dark-800 rounded-2xl border border-gray-100 dark:border-dark-700 overflow-x-auto mt-4">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 dark:bg-dark-700 text-gray-500 dark:text-gray-400 uppercase text-xs">
              <tr>
                <th className="px-4 py-3 w-8"><SelectCheckbox checked={table.paginated.length > 0 && table.paginated.every((a) => table.selected.includes(a._id))} onChange={table.toggleSelectAll} /></th>
                <SortHeader label="Title" field="title" sortField={table.sortField} sortOrder={table.sortOrder} onSort={table.toggleSort} />
                <SortHeader label="Priority" field="priority" sortField={table.sortField} sortOrder={table.sortOrder} onSort={table.toggleSort} />
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Pinned</th>
                <SortHeader label="Created" field="createdAt" sortField={table.sortField} sortOrder={table.sortOrder} onSort={table.toggleSort} />
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-dark-700">
              {table.paginated.map((a) => (
                <tr key={a._id} className="hover:bg-gray-50 dark:hover:bg-dark-700/50 transition-colors">
                  <td className="px-4 py-3"><SelectCheckbox checked={table.selected.includes(a._id)} onChange={() => table.toggleSelect(a._id)} /></td>
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-white max-w-xs truncate">{a.title}</td>
                  <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${PRIORITY_BADGE[a.priority]}`}>{a.priority}</span></td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${a.isActive ? 'bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400' : 'bg-gray-100 text-gray-500 dark:bg-gray-500/20 dark:text-gray-400'}`}>{a.isActive ? 'Active' : 'Inactive'}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{a.isPinned ? '📌' : '—'}</td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{new Date(a.createdAt).toLocaleDateString('en-IN')}</td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => openEdit(a)} className="text-accent hover:text-accent-dark mr-3 text-xs font-medium">Edit</button>
                    <button onClick={() => handleDelete(a._id)} className="text-red-500 hover:text-red-400 text-xs font-medium">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination current={table.page} total={table.totalPages} onChange={table.setPage} />

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={() => setShowModal(false)}>
          <div className="bg-white dark:bg-dark-800 rounded-2xl border border-gray-200 dark:border-dark-700 shadow-2xl w-full max-w-lg mx-4 p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">{editing ? 'Edit Announcement' : 'New Announcement'}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1 block">Title *</label>
                <input value={form.title} onChange={change('title')} className={inputCls} required />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1 block">Description *</label>
                <textarea value={form.description} onChange={change('description')} rows={3} className={inputCls} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1 block">Priority</label>
                  <select value={form.priority} onChange={change('priority')} className={inputCls}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1 block">Expiry Date</label>
                  <input type="date" value={form.expiryDate} onChange={change('expiryDate')} className={inputCls} />
                </div>
              </div>
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <input type="checkbox" checked={form.isActive} onChange={change('isActive')} className="rounded border-gray-300 text-accent focus:ring-accent" /> Active
                </label>
                <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <input type="checkbox" checked={form.isPinned} onChange={change('isPinned')} className="rounded border-gray-300 text-accent focus:ring-accent" /> Pinned
                </label>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 rounded-xl text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-700">Cancel</button>
                <button type="submit" disabled={submitting} className="bg-accent text-white px-5 py-2 rounded-xl text-sm font-medium hover:bg-accent-dark disabled:opacity-50 transition-colors">
                  {submitting ? 'Saving...' : editing ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
