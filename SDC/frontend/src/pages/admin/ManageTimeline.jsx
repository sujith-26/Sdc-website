import { useEffect, useState } from 'react';
import api from '../../api/axios';
import useTableControls from '../../hooks/useTableControls';
import {
  SearchBar,
  SortHeader,
  Pagination,
  BulkActions,
  SelectCheckbox,
} from '../../components/admin/TableControls';

const emptyEntry = {
  title: '',
  description: '',
  date: '',
  category: 'milestone',
};

const inputCls = 'w-full border border-gray-200 dark:border-dark-600 bg-white dark:bg-dark-700 text-gray-900 dark:text-gray-100 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-colors placeholder:text-gray-400 dark:placeholder:text-gray-500';

export default function ManageTimeline() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyEntry);
  const [image, setImage] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const table = useTableControls(entries, {
    defaultSort: 'date',
    defaultOrder: 'desc',
    pageSize: 10,
    searchFields: ['title', 'category'],
  });

  const fetchEntries = () => {
    api
      .get('/timeline')
      .then((res) => setEntries(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchEntries();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyEntry);
    setImage(null);
    setShowModal(true);
  };

  const openEdit = (entry) => {
    setEditing(entry._id);
    setForm({
      title: entry.title,
      description: entry.description,
      date: entry.date?.slice(0, 10) || '',
      category: entry.category,
    });
    setImage(null);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (image) fd.append('image', image);
    try {
      if (editing)
        await api.put(`/timeline/${editing}`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      else
        await api.post('/timeline', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      setShowModal(false);
      fetchEntries();
    } catch {
      /* handled by interceptor */
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this timeline entry?')) return;
    await api.delete(`/timeline/${id}`);
    fetchEntries();
  };

  const handleBulkDelete = async () => {
    if (!window.confirm(`Delete ${table.selected.length} entries?`)) return;
    await api.post('/timeline/bulk-delete', { ids: table.selected });
    table.clearSelection();
    fetchEntries();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <SearchBar
            value={table.search}
            onChange={table.setSearch}
            placeholder="Search timeline..."
          />
          <button
            onClick={openCreate}
            className="bg-accent text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-accent-dark"
          >
            + Add Entry
          </button>
        </div>
      </div>

      <BulkActions
        selected={table.selected}
        onDelete={handleBulkDelete}
        clearSelection={table.clearSelection}
      />

      {loading ? (
        <div className="flex items-center justify-center h-40"><div className="animate-spin rounded-full h-7 w-7 border-b-2 border-accent" /></div>
      ) : table.paginated.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400 py-8 text-center">No timeline entries found.</p>
      ) : (
        <div className="bg-white dark:bg-dark-800 rounded-xl border border-gray-100 dark:border-dark-700 overflow-x-auto mt-4">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 dark:bg-dark-700 text-gray-500 dark:text-gray-400 uppercase text-xs">
              <tr>
                <th className="px-4 py-3 w-8">
                  <SelectCheckbox
                    checked={
                      table.paginated.length > 0 &&
                      table.paginated.every((e) => table.selected.includes(e._id))
                    }
                    onChange={table.toggleSelectAll}
                  />
                </th>
                <SortHeader
                  label="Title"
                  field="title"
                  sortField={table.sortField}
                  sortOrder={table.sortOrder}
                  onSort={table.toggleSort}
                />
                <SortHeader
                  label="Date"
                  field="date"
                  sortField={table.sortField}
                  sortOrder={table.sortOrder}
                  onSort={table.toggleSort}
                />
                <SortHeader
                  label="Category"
                  field="category"
                  sortField={table.sortField}
                  sortOrder={table.sortOrder}
                  onSort={table.toggleSort}
                />
                <th className="px-4 py-3">Image</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-dark-700">
              {table.paginated.map((entry) => (
                <tr key={entry._id} className="hover:bg-gray-50 dark:hover:bg-dark-700/50">
                  <td className="px-4 py-3">
                    <SelectCheckbox
                      checked={table.selected.includes(entry._id)}
                      onChange={() => table.toggleSelect(entry._id)}
                    />
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-900">{entry.title}</td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400">
                    {new Date(entry.date).toLocaleDateString('en-IN')}
                  </td>
                  <td className="px-4 py-3">
                    <span className="capitalize bg-accent/10 text-accent dark:text-accent-light px-2 py-0.5 rounded text-xs">
                      {entry.category}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {entry.image ? (
                      <img
                        src={entry.image}
                        alt=""
                        className="w-10 h-10 rounded object-cover"
                      />
                    ) : (
                      <span className="text-gray-400 dark:text-gray-500 text-xs">None</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      onClick={() => openEdit(entry)}
                      className="text-accent hover:text-accent-dark dark:hover:text-accent-light text-xs font-medium"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(entry._id)}
                      className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 dark:text-red-400 dark:hover:text-red-300 text-xs font-medium"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination
            page={table.page}
            totalPages={table.totalPages}
            setPage={table.setPage}
            totalFiltered={table.totalFiltered}
          />
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-dark-800 rounded-xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto p-6 border border-gray-200 dark:border-dark-700 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                {editing ? 'Edit Entry' : 'Add Timeline Entry'}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:text-gray-400 text-xl"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Title"
                required
                className={inputCls}
              />
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Description"
                rows={3}
                required
                className={`${inputCls} resize-none`}
              />
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                required
                className={inputCls}
              />
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={inputCls}
              >
                {['milestone', 'achievement', 'event', 'founding', 'other'].map((c) => (
                  <option key={c} value={c}>
                    {c.charAt(0).toUpperCase() + c.slice(1)}
                  </option>
                ))}
              </select>
              <div>
                <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">Image (optional)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImage(e.target.files[0])}
                  className="text-sm text-gray-600 dark:text-gray-400"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-accent text-white py-2 rounded-lg text-sm font-medium hover:bg-accent-dark disabled:opacity-50"
              >
                {submitting ? 'Saving...' : editing ? 'Update Entry' : 'Create Entry'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
