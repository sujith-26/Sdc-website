import { useEffect, useState } from 'react';
import api from '../../api/axios';
import useTableControls from '../../hooks/useTableControls';
import { SearchBar, SortHeader, Pagination, BulkActions, SelectCheckbox } from '../../components/admin/TableControls';

const emptyMember = {
  name: '',
  role: '',
  department: '',
  year: '',
  order: 0,
  linkedin: '',
  github: '',
  instagram: '',
};

const inputCls = 'w-full border border-gray-200 dark:border-dark-600 bg-white dark:bg-dark-700 text-gray-900 dark:text-gray-100 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-colors placeholder:text-gray-400 dark:placeholder:text-gray-500';

export default function ManageTeam() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyMember);
  const [image, setImage] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const table = useTableControls(members, {
    defaultSort: 'order',
    defaultOrder: 'asc',
    pageSize: 10,
    searchFields: ['name', 'role', 'department'],
  });

  const fetchMembers = () => {
    api
      .get('/team')
      .then((res) => setMembers(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyMember);
    setImage(null);
    setShowModal(true);
  };

  const openEdit = (m) => {
    setEditing(m._id);
    setForm({
      name: m.name,
      role: m.role,
      department: m.department,
      year: m.year,
      order: m.order || 0,
      linkedin: m.socialLinks?.linkedin || '',
      github: m.socialLinks?.github || '',
      instagram: m.socialLinks?.instagram || '',
    });
    setImage(null);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const fd = new FormData();
    fd.append('name', form.name);
    fd.append('role', form.role);
    fd.append('department', form.department);
    fd.append('year', form.year);
    fd.append('order', form.order);
    fd.append('socialLinks[linkedin]', form.linkedin);
    fd.append('socialLinks[github]', form.github);
    fd.append('socialLinks[instagram]', form.instagram);
    if (image) fd.append('image', image);

    try {
      if (editing) {
        await api.put(`/team/${editing}`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        await api.post('/team', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }
      setShowModal(false);
      fetchMembers();
    } catch {
      /* handled by interceptor */
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this member?')) return;
    await api.delete(`/team/${id}`);
    fetchMembers();
  };

  const handleBulkDelete = async () => {
    if (!window.confirm(`Delete ${table.selected.length} members?`)) return;
    await api.post('/team/bulk-delete', { ids: table.selected });
    table.clearSelection();
    fetchMembers();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <SearchBar value={table.search} onChange={table.setSearch} placeholder="Search members..." />
          <button onClick={openCreate} className="bg-accent text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-accent-dark">+ Add Member</button>
        </div>
      </div>

      <BulkActions selected={table.selected} onDelete={handleBulkDelete} clearSelection={table.clearSelection} />

      {loading ? (
        <div className="flex items-center justify-center h-40"><div className="animate-spin rounded-full h-7 w-7 border-b-2 border-accent" /></div>
      ) : table.paginated.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400 py-8 text-center">No team members found.</p>
      ) : (
        <div className="bg-white dark:bg-dark-800 rounded-2xl border border-gray-100 dark:border-dark-700 overflow-x-auto mt-4">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 dark:bg-dark-700 text-gray-500 dark:text-gray-400 uppercase text-xs">
              <tr>
                <th className="px-4 py-3 w-8">
                  <SelectCheckbox checked={table.paginated.length > 0 && table.paginated.every((m) => table.selected.includes(m._id))} onChange={table.toggleSelectAll} />
                </th>
                <SortHeader label="Name" field="name" sortField={table.sortField} sortOrder={table.sortOrder} onSort={table.toggleSort} />
                <SortHeader label="Role" field="role" sortField={table.sortField} sortOrder={table.sortOrder} onSort={table.toggleSort} />
                <SortHeader label="Dept" field="department" sortField={table.sortField} sortOrder={table.sortOrder} onSort={table.toggleSort} />
                <SortHeader label="Year" field="year" sortField={table.sortField} sortOrder={table.sortOrder} onSort={table.toggleSort} />
                <SortHeader label="Order" field="order" sortField={table.sortField} sortOrder={table.sortOrder} onSort={table.toggleSort} />
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-dark-700">
              {table.paginated.map((m) => (
                <tr key={m._id} className="hover:bg-gray-50 dark:hover:bg-dark-700/50">
                  <td className="px-4 py-3"><SelectCheckbox checked={table.selected.includes(m._id)} onChange={() => table.toggleSelect(m._id)} /></td>
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-white flex items-center gap-2">
                    {m.image ? (
                      <img src={m.image} alt="" className="w-8 h-8 rounded-full object-cover" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center text-accent dark:text-accent-light text-xs font-bold">{m.name.charAt(0)}</div>
                    )}
                    {m.name}
                  </td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{m.role}</td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{m.department}</td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{m.year}</td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{m.order}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button onClick={() => openEdit(m)} className="text-accent hover:text-accent-dark dark:hover:text-accent-light text-xs font-medium">Edit</button>
                    <button onClick={() => handleDelete(m._id)} className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 dark:text-red-400 dark:hover:text-red-300 text-xs font-medium">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={table.page} totalPages={table.totalPages} setPage={table.setPage} totalFiltered={table.totalFiltered} />
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-dark-800 rounded-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto p-6 border border-gray-200 dark:border-dark-700 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                {editing ? 'Edit Member' : 'Add Member'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:text-gray-400 text-xl">
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Full Name"
                required
                className={inputCls}
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  placeholder="Role (e.g. President)"
                  required
                  className={inputCls}
                />
                <input
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  placeholder="Department"
                  required
                  className={inputCls}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={form.year}
                  onChange={(e) => setForm({ ...form, year: e.target.value })}
                  required
                  className={inputCls}
                >
                  <option value="">Year</option>
                  <option value="1">1st</option>
                  <option value="2">2nd</option>
                  <option value="3">3rd</option>
                  <option value="4">4th</option>
                </select>
                <input
                  type="number"
                  value={form.order}
                  onChange={(e) => setForm({ ...form, order: e.target.value })}
                  placeholder="Display Order"
                  className={inputCls}
                />
              </div>

              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium pt-1">Social Links (optional)</p>
              <div className="grid grid-cols-1 gap-3">
                <input
                  value={form.linkedin}
                  onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
                  placeholder="LinkedIn URL"
                  className={inputCls}
                />
                <input
                  value={form.github}
                  onChange={(e) => setForm({ ...form, github: e.target.value })}
                  placeholder="GitHub URL"
                  className={inputCls}
                />
                <input
                  value={form.instagram}
                  onChange={(e) => setForm({ ...form, instagram: e.target.value })}
                  placeholder="Instagram URL"
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">Photo</label>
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
                className="w-full bg-accent text-white py-2 rounded-xl text-sm font-medium hover:bg-accent-dark disabled:opacity-50"
              >
                {submitting ? 'Saving...' : editing ? 'Update Member' : 'Add Member'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
