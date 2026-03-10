import { useEffect, useState, useRef } from 'react';
import api from '../../api/axios';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import useTableControls from '../../hooks/useTableControls';
import { SearchBar, SortHeader, Pagination, BulkActions, SelectCheckbox } from '../../components/admin/TableControls';
import { inputCls } from '../../utils/formStyles';

const emptyPost = {
  title: '',
  content: '',
  author: '',
  tags: '',
  isPublished: false,
};

export default function ManageBlog() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyPost);
  const [thumbnail, setThumbnail] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [preview, setPreview] = useState(false);
  const textareaRef = useRef(null);

  const table = useTableControls(posts, {
    defaultSort: 'createdAt',
    defaultOrder: 'desc',
    pageSize: 10,
    searchFields: ['title', 'author'],
  });

  const fetchPosts = () => {
    api
      .get('/blog?all=true')
      .then((res) => setPosts(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyPost);
    setThumbnail(null);
    setPreview(false);
    setShowModal(true);
  };

  const openEdit = (p) => {
    setEditing(p._id);
    setForm({
      title: p.title,
      content: p.content,
      author: p.author,
      tags: (p.tags || []).join(', '),
      isPublished: p.isPublished,
    });
    setThumbnail(null);
    setPreview(false);
    setShowModal(true);
  };

  const insertMarkdown = (prefix, suffix = '') => {
    const ta = textareaRef.current;
    if (!ta) return;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const selected = form.content.substring(start, end);
    const newContent = form.content.substring(0, start) + prefix + selected + suffix + form.content.substring(end);
    setForm({ ...form, content: newContent });
    setTimeout(() => {
      ta.focus();
      ta.setSelectionRange(start + prefix.length, start + prefix.length + selected.length);
    }, 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const fd = new FormData();
    fd.append('title', form.title);
    fd.append('content', form.content);
    fd.append('author', form.author);
    fd.append('isPublished', form.isPublished);
    form.tags.split(',').map((t) => t.trim()).filter(Boolean).forEach((t) => fd.append('tags', t));
    if (thumbnail) fd.append('thumbnail', thumbnail);

    try {
      if (editing) {
        await api.put(`/blog/${editing}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      } else {
        await api.post('/blog', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      }
      setShowModal(false);
      fetchPosts();
    } catch {
      /* handled by interceptor */
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this post?')) return;
    await api.delete(`/blog/${id}`);
    fetchPosts();
  };

  const handleBulkDelete = async () => {
    if (!window.confirm(`Delete ${table.selected.length} posts?`)) return;
    await api.post('/blog/bulk-delete', { ids: table.selected });
    table.clearSelection();
    fetchPosts();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <SearchBar value={table.search} onChange={table.setSearch} placeholder="Search posts..." />
          <button onClick={openCreate} className="bg-accent text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-accent-dark">
            + New Post
          </button>
        </div>
      </div>

      <BulkActions selected={table.selected} onDelete={handleBulkDelete} clearSelection={table.clearSelection} />

      {loading ? (
        <div className="flex items-center justify-center h-40"><div className="animate-spin rounded-full h-7 w-7 border-b-2 border-accent" /></div>
      ) : table.paginated.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400 py-8 text-center">No blog posts found.</p>
      ) : (
        <div className="bg-white dark:bg-dark-800 rounded-2xl border border-gray-100 dark:border-dark-700 overflow-x-auto mt-4">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 dark:bg-dark-700 text-gray-500 dark:text-gray-400 uppercase text-xs">
              <tr>
                <th className="px-4 py-3 w-8">
                  <SelectCheckbox checked={table.paginated.length > 0 && table.paginated.every((p) => table.selected.includes(p._id))} onChange={table.toggleSelectAll} />
                </th>
                <SortHeader label="Title" field="title" sortField={table.sortField} sortOrder={table.sortOrder} onSort={table.toggleSort} />
                <SortHeader label="Author" field="author" sortField={table.sortField} sortOrder={table.sortOrder} onSort={table.toggleSort} />
                <th className="px-4 py-3">Status</th>
                <SortHeader label="Date" field="createdAt" sortField={table.sortField} sortOrder={table.sortOrder} onSort={table.toggleSort} />
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-dark-700">
              {table.paginated.map((p) => (
                <tr key={p._id} className="hover:bg-gray-50 dark:hover:bg-dark-700/50">
                  <td className="px-4 py-3">
                    <SelectCheckbox checked={table.selected.includes(p._id)} onChange={() => table.toggleSelect(p._id)} />
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-900">{p.title}</td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{p.author}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${p.isPublished ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' : 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400'}`}>
                      {p.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{new Date(p.createdAt).toLocaleDateString('en-IN')}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button onClick={() => openEdit(p)} className="text-accent hover:text-accent-dark dark:hover:text-accent-light text-xs font-medium">Edit</button>
                    <button onClick={() => handleDelete(p._id)} className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 dark:text-red-400 dark:hover:text-red-300 text-xs font-medium">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={table.page} totalPages={table.totalPages} setPage={table.setPage} totalFiltered={table.totalFiltered} />
        </div>
      )}

      {/* Modal with Markdown editor */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-dark-800 rounded-2xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto p-6 border border-gray-200 dark:border-dark-700 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{editing ? 'Edit Post' : 'New Post'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:text-gray-400 text-xl">&times;</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Post Title" required className={inputCls} />

              {/* Markdown toolbar */}
              <div>
                <div className="flex items-center gap-1 mb-1 flex-wrap">
                  <button type="button" onClick={() => insertMarkdown('**', '**')} className="px-2 py-1 text-xs font-bold border border-gray-200 dark:border-dark-600 rounded hover:bg-gray-100 dark:hover:bg-dark-600 text-gray-700 dark:text-gray-300" title="Bold">B</button>
                  <button type="button" onClick={() => insertMarkdown('*', '*')} className="px-2 py-1 text-xs italic border border-gray-200 dark:border-dark-600 rounded hover:bg-gray-100 dark:hover:bg-dark-600 text-gray-700 dark:text-gray-300" title="Italic">I</button>
                  <button type="button" onClick={() => insertMarkdown('## ')} className="px-2 py-1 text-xs border border-gray-200 dark:border-dark-600 rounded hover:bg-gray-100 dark:hover:bg-dark-600 text-gray-700 dark:text-gray-300" title="Heading">H2</button>
                  <button type="button" onClick={() => insertMarkdown('### ')} className="px-2 py-1 text-xs border border-gray-200 dark:border-dark-600 rounded hover:bg-gray-100 dark:hover:bg-dark-600 text-gray-700 dark:text-gray-300" title="Heading 3">H3</button>
                  <button type="button" onClick={() => insertMarkdown('- ')} className="px-2 py-1 text-xs border border-gray-200 dark:border-dark-600 rounded hover:bg-gray-100 dark:hover:bg-dark-600 text-gray-700 dark:text-gray-300" title="List">• List</button>
                  <button type="button" onClick={() => insertMarkdown('1. ')} className="px-2 py-1 text-xs border border-gray-200 dark:border-dark-600 rounded hover:bg-gray-100 dark:hover:bg-dark-600 text-gray-700 dark:text-gray-300" title="Ordered List">1. List</button>
                  <button type="button" onClick={() => insertMarkdown('[', '](url)')} className="px-2 py-1 text-xs border border-gray-200 dark:border-dark-600 rounded hover:bg-gray-100 dark:hover:bg-dark-600 text-gray-700 dark:text-gray-300" title="Link">Link</button>
                  <button type="button" onClick={() => insertMarkdown('`', '`')} className="px-2 py-1 text-xs border border-gray-200 dark:border-dark-600 rounded hover:bg-gray-100 dark:hover:bg-dark-600 text-gray-700 dark:text-gray-300 font-mono" title="Code">Code</button>
                  <button type="button" onClick={() => insertMarkdown('> ')} className="px-2 py-1 text-xs border border-gray-200 dark:border-dark-600 rounded hover:bg-gray-100 dark:hover:bg-dark-600 text-gray-700 dark:text-gray-300" title="Quote">" Quote</button>
                  <div className="ml-auto">
                    <button type="button" onClick={() => setPreview(!preview)} className={`px-2 py-1 text-xs border rounded ${preview ? 'bg-accent/10 text-accent dark:text-accent-light' : 'hover:bg-gray-100'}`}>
                      {preview ? 'Edit' : 'Preview'}
                    </button>
                  </div>
                </div>

                {preview ? (
                  <div className="border border-gray-200 dark:border-dark-600 rounded-lg p-4 min-h-[200px] prose prose-sm dark:prose-invert max-w-none overflow-auto bg-white dark:bg-dark-700">
                    <Markdown remarkPlugins={[remarkGfm]}>{form.content || '*Nothing to preview*'}</Markdown>
                  </div>
                ) : (
                  <textarea
                    ref={textareaRef}
                    value={form.content}
                    onChange={(e) => setForm({ ...form, content: e.target.value })}
                    placeholder="Write content in Markdown..."
                    rows={10}
                    required
                    className={`${inputCls} resize-none font-mono`}
                  />
                )}
              </div>

              <input value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} placeholder="Author Name" required className={inputCls} />
              <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="Tags (comma separated)" className={inputCls} />
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} className="rounded border-gray-300 dark:border-dark-500 dark:bg-dark-700 text-accent" />
                Publish immediately
              </label>
              <div>
                <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">Thumbnail</label>
                <input type="file" accept="image/*" onChange={(e) => setThumbnail(e.target.files[0])} className="text-sm text-gray-600 dark:text-gray-400" />
              </div>
              <button type="submit" disabled={submitting} className="w-full bg-accent text-white py-2 rounded-xl text-sm font-medium hover:bg-accent-dark disabled:opacity-50">
                {submitting ? 'Saving...' : editing ? 'Update Post' : 'Create Post'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
