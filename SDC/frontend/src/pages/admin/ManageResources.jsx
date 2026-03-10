import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { FaTrash, FaDownload } from 'react-icons/fa';
import useTableControls from '../../hooks/useTableControls';
import { SearchBar, SortHeader, Pagination, BulkActions, SelectCheckbox } from '../../components/admin/TableControls';

import { inputCls } from '../../utils/formStyles';

const categories = ['notes', 'slides', 'ebook', 'video', 'link', 'other'];

export default function ManageResources() {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', category: 'notes', uploadedBy: '', fileUrl: '' });
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const table = useTableControls(resources, {
    defaultSort: 'createdAt',
    defaultOrder: 'desc',
    pageSize: 10,
    searchFields: ['title', 'category', 'uploadedBy'],
  });

  const fetchResources = () => {
    api
      .get('/resources')
      .then((res) => setResources(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchResources();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ title: '', description: '', category: 'notes', uploadedBy: '', fileUrl: '' });
    setFile(null);
    setShowModal(true);
  };

  const openEdit = (r) => {
    setEditing(r._id);
    setForm({
      title: r.title,
      description: r.description || '',
      category: r.category,
      uploadedBy: r.uploadedBy || '',
      fileUrl: r.fileUrl || '',
    });
    setFile(null);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const fd = new FormData();
    fd.append('title', form.title);
    fd.append('description', form.description);
    fd.append('category', form.category);
    fd.append('uploadedBy', form.uploadedBy || 'Admin');
    if (file) {
      fd.append('file', file);
    } else if (form.fileUrl) {
      fd.append('fileUrl', form.fileUrl);
    }

    try {
      if (editing) {
        await api.put(`/resources/${editing}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      } else {
        await api.post('/resources', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      }
      setShowModal(false);
      fetchResources();
    } catch {
      /* handled by interceptor */
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this resource?')) return;
    await api.delete(`/resources/${id}`);
    fetchResources();
  };

  const handleBulkDelete = async () => {
    if (!window.confirm(`Delete ${table.selected.length} resources?`)) return;
    await api.post('/resources/bulk-delete', { ids: table.selected });
    table.clearSelection();
    fetchResources();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <SearchBar value={table.search} onChange={table.setSearch} placeholder="Search resources..." />
          <button onClick={openCreate} className="bg-accent text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-accent-dark">
            + Add Resource
          </button>
        </div>
      </div>

      <BulkActions selected={table.selected} onDelete={handleBulkDelete} clearSelection={table.clearSelection} />

      {loading ? (
        <div className="flex items-center justify-center h-40"><div className="animate-spin rounded-full h-7 w-7 border-b-2 border-accent" /></div>
      ) : table.paginated.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400 py-8 text-center">No resources found.</p>
      ) : (
        <div className="bg-white dark:bg-dark-800 rounded-2xl border border-gray-100 dark:border-dark-700 overflow-x-auto mt-4">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 dark:bg-dark-700 text-gray-500 dark:text-gray-400 uppercase text-xs">
              <tr>
                <th className="px-4 py-3 w-8">
                  <SelectCheckbox checked={table.paginated.length > 0 && table.paginated.every((r) => table.selected.includes(r._id))} onChange={table.toggleSelectAll} />
                </th>
                <SortHeader label="Title" field="title" sortField={table.sortField} sortOrder={table.sortOrder} onSort={table.toggleSort} />
                <SortHeader label="Category" field="category" sortField={table.sortField} sortOrder={table.sortOrder} onSort={table.toggleSort} />
                <SortHeader label="Uploaded By" field="uploadedBy" sortField={table.sortField} sortOrder={table.sortOrder} onSort={table.toggleSort} />
                <SortHeader label="Date" field="createdAt" sortField={table.sortField} sortOrder={table.sortOrder} onSort={table.toggleSort} />
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-dark-700">
              {table.paginated.map((r) => (
                <tr key={r._id} className="hover:bg-gray-50 dark:hover:bg-dark-700/50">
                  <td className="px-4 py-3">
                    <SelectCheckbox checked={table.selected.includes(r._id)} onChange={() => table.toggleSelect(r._id)} />
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-900">{r.title}</td>
                  <td className="px-4 py-3">
                    <span className="capitalize bg-accent/10 text-accent dark:text-accent-light px-2 py-0.5 rounded text-xs">{r.category}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{r.uploadedBy}</td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{new Date(r.createdAt).toLocaleDateString('en-IN')}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <a href={r.fileUrl} target="_blank" rel="noopener noreferrer" className="text-accent hover:text-accent-dark dark:hover:text-accent-light inline-flex items-center gap-1 text-xs font-medium">
                      <FaDownload size={10} /> Download
                    </a>
                    <button onClick={() => openEdit(r)} className="text-accent hover:text-accent-dark dark:hover:text-accent-light text-xs font-medium">Edit</button>
                    <button onClick={() => handleDelete(r._id)} className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 dark:text-red-400 dark:hover:text-red-300 inline-flex items-center gap-1 text-xs font-medium">
                      <FaTrash size={10} /> Delete
                    </button>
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
          <div className="bg-white dark:bg-dark-800 rounded-2xl w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto p-6 border border-gray-200 dark:border-dark-700 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{editing ? 'Edit Resource' : 'Add Resource'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:text-gray-400 text-xl">&times;</button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Title" required className={inputCls} />
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description (optional)" rows={2} className={`${inputCls} resize-none`} />
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputCls}>
                {categories.map((c) => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
              </select>
              <input value={form.uploadedBy} onChange={(e) => setForm({ ...form, uploadedBy: e.target.value })} placeholder="Uploaded By (default: Admin)" className={inputCls} />
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Upload a file OR provide a URL:</p>
              <div>
                <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">File</label>
                <input type="file" onChange={(e) => { setFile(e.target.files[0]); setForm({ ...form, fileUrl: '' }); }} className="text-sm text-gray-600 dark:text-gray-400" />
              </div>
              <input value={form.fileUrl} onChange={(e) => { setForm({ ...form, fileUrl: e.target.value }); setFile(null); }} placeholder="Or paste a URL" className={inputCls} />
              <button type="submit" disabled={submitting || (!editing && !file && !form.fileUrl)} className="w-full bg-accent text-white py-2 rounded-xl text-sm font-medium hover:bg-accent-dark disabled:opacity-50">
                {submitting ? 'Saving...' : editing ? 'Update Resource' : 'Add Resource'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
