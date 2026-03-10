import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { FaTrash, FaPen } from 'react-icons/fa';
import useTableControls from '../../hooks/useTableControls';
import { SearchBar, Pagination, BulkActions, SelectCheckbox } from '../../components/admin/TableControls';

const inputCls = 'w-full border border-gray-200 dark:border-dark-600 bg-white dark:bg-dark-700 text-gray-900 dark:text-gray-100 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-colors placeholder:text-gray-400 dark:placeholder:text-gray-500';

export default function ManageGallery() {
  const [images, setImages] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title: '', caption: '', event: '' });
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const table = useTableControls(images, {
    pageSize: 12,
    searchFields: ['title', 'caption'],
  });

  const fetchData = () => {
    Promise.all([api.get('/gallery'), api.get('/events')])
      .then(([gRes, eRes]) => {
        setImages(gRes.data.data);
        setEvents(eRes.data.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ title: '', caption: '', event: '' });
    setFile(null);
    setShowModal(true);
  };

  const openEdit = (img) => {
    setEditing(img._id);
    setForm({ title: img.title, caption: img.caption || '', event: img.event?._id || img.event || '' });
    setFile(null);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!editing && !file) return;
    setSubmitting(true);
    const fd = new FormData();
    fd.append('title', form.title);
    fd.append('caption', form.caption);
    if (form.event) fd.append('event', form.event);
    if (file) fd.append('image', file);

    try {
      if (editing) {
        await api.put(`/gallery/${editing}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      } else {
        await api.post('/gallery', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      }
      setShowModal(false);
      fetchData();
    } catch {
      /* handled by interceptor */
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this image?')) return;
    await api.delete(`/gallery/${id}`);
    fetchData();
  };

  const handleBulkDelete = async () => {
    if (!window.confirm(`Delete ${table.selected.length} images?`)) return;
    await api.post('/gallery/bulk-delete', { ids: table.selected });
    table.clearSelection();
    fetchData();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <SearchBar value={table.search} onChange={table.setSearch} placeholder="Search images..." />
          <button onClick={openCreate} className="bg-accent text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-accent-dark">
            + Upload Image
          </button>
        </div>
      </div>

      <BulkActions selected={table.selected} onDelete={handleBulkDelete} clearSelection={table.clearSelection} />

      {loading ? (
        <div className="flex items-center justify-center h-40"><div className="animate-spin rounded-full h-7 w-7 border-b-2 border-accent" /></div>
      ) : table.paginated.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400 py-8 text-center">No images found.</p>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-4">
            {table.paginated.map((img) => (
              <div key={img._id} className="relative group rounded-2xl overflow-hidden border border-gray-100 dark:border-dark-700 bg-white dark:bg-dark-800">
                <div className="absolute top-2 left-2 z-10">
                  <SelectCheckbox
                    checked={table.selected.includes(img._id)}
                    onChange={() => table.toggleSelect(img._id)}
                  />
                </div>
                <img src={img.image} alt={img.title} className="w-full h-40 object-cover" />
                <div className="p-3">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{img.title}</p>
                  {img.caption && <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{img.caption}</p>}
                </div>
                <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEdit(img)} className="bg-accent text-white p-1.5 rounded-lg">
                    <FaPen size={11} />
                  </button>
                  <button onClick={() => handleDelete(img._id)} className="bg-red-600 text-white p-1.5 rounded-lg">
                    <FaTrash size={11} />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 bg-white dark:bg-dark-800 rounded-2xl border border-gray-100 dark:border-dark-700">
            <Pagination page={table.page} totalPages={table.totalPages} setPage={table.setPage} totalFiltered={table.totalFiltered} />
          </div>
        </>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-dark-800 rounded-2xl w-full max-w-md mx-4 p-6 border border-gray-200 dark:border-dark-700 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{editing ? 'Edit Image' : 'Upload Image'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:text-gray-400 text-xl">&times;</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Title" required className={inputCls} />
              <input value={form.caption} onChange={(e) => setForm({ ...form, caption: e.target.value })} placeholder="Caption (optional)" className={inputCls} />
              <select value={form.event} onChange={(e) => setForm({ ...form, event: e.target.value })} className={inputCls}>
                <option value="">Link to Event (optional)</option>
                {events.map((ev) => <option key={ev._id} value={ev._id}>{ev.title}</option>)}
              </select>
              <div>
                <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">Image {!editing && '*'}</label>
                <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} required={!editing} className="text-sm text-gray-600 dark:text-gray-400" />
              </div>
              <button type="submit" disabled={submitting} className="w-full bg-accent text-white py-2 rounded-xl text-sm font-medium hover:bg-accent-dark disabled:opacity-50">
                {submitting ? 'Saving...' : editing ? 'Update' : 'Upload'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
