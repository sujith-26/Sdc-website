import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { FaTrash, FaEnvelopeOpen, FaEnvelope, FaReply } from 'react-icons/fa';
import useTableControls from '../../hooks/useTableControls';
import { SearchBar, BulkActions, SelectCheckbox } from '../../components/admin/TableControls';

const inputCls = 'w-full border border-gray-200 dark:border-dark-600 bg-white dark:bg-dark-700 text-gray-900 dark:text-gray-100 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-colors placeholder:text-gray-400 dark:placeholder:text-gray-500';

export default function Messages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [replying, setReplying] = useState(false);

  const table = useTableControls(messages, {
    pageSize: 50,
    searchFields: ['name', 'email', 'subject', 'message'],
  });

  const fetchMessages = () => {
    api
      .get('/contact')
      .then((res) => setMessages(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const markRead = async (id) => {
    await api.patch(`/contact/${id}/read`);
    fetchMessages();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this message?')) return;
    await api.delete(`/contact/${id}`);
    if (selected?._id === id) setSelected(null);
    fetchMessages();
  };

  const handleBulkDelete = async () => {
    if (!window.confirm(`Delete ${table.selected.length} messages?`)) return;
    await api.post('/contact/bulk-delete', { ids: table.selected });
    table.clearSelection();
    if (selected && table.selected.includes(selected._id)) setSelected(null);
    fetchMessages();
  };

  const openMessage = (msg) => {
    setSelected(msg);
    setReplyText('');
    if (!msg.isRead) markRead(msg._id);
  };

  const handleReply = async () => {
    if (!replyText.trim()) return;
    setReplying(true);
    try {
      await api.post(`/contact/${selected._id}/reply`, { reply: replyText });
      setReplyText('');
      fetchMessages();
      // Update selected with reply info
      setSelected((prev) => ({ ...prev, reply: replyText, repliedAt: new Date() }));
    } catch {
      /* handled by interceptor */
    } finally {
      setReplying(false);
    }
  };

  const unread = messages.filter((m) => !m.isRead).length;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <SearchBar value={table.search} onChange={table.setSearch} placeholder="Search messages..." />
      </div>

      <BulkActions selected={table.selected} onDelete={handleBulkDelete} clearSelection={table.clearSelection} />

      {loading ? (
        <div className="flex items-center justify-center h-40"><div className="animate-spin rounded-full h-7 w-7 border-b-2 border-accent" /></div>
      ) : table.filtered.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400 py-8 text-center">No messages found.</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-4">
          {/* Message list */}
          <div className="lg:col-span-1 space-y-2 max-h-[70vh] overflow-y-auto">
            {table.filtered.map((msg) => (
              <div key={msg._id} className="flex items-start gap-2">
                <div className="pt-3.5">
                  <SelectCheckbox checked={table.selected.includes(msg._id)} onChange={() => table.toggleSelect(msg._id)} />
                </div>
                <button
                  onClick={() => openMessage(msg)}
                  className={`flex-1 text-left p-3 rounded-lg border transition-colors ${
                    selected?._id === msg._id
                      ? 'border-accent bg-accent/5 dark:bg-accent/10'
                      : msg.isRead
                      ? 'border-gray-200 dark:border-dark-700 bg-white dark:bg-dark-800 hover:bg-gray-50 dark:hover:bg-dark-700/50'
                      : 'border-accent/30 bg-accent/5 dark:bg-accent/10 hover:bg-accent/10'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {msg.isRead ? (
                      <FaEnvelopeOpen className="text-gray-400 dark:text-gray-500" size={12} />
                    ) : (
                      <FaEnvelope className="text-accent dark:text-accent-light" size={12} />
                    )}
                    <span className={`text-sm font-medium truncate ${msg.isRead ? 'text-gray-700 dark:text-gray-300' : 'text-gray-900 dark:text-white'}`}>
                      {msg.name}
                    </span>
                    {msg.reply && <span className="text-xs bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 px-1.5 py-0.5 rounded ml-auto">Replied</span>}
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">{msg.subject}</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                    {new Date(msg.createdAt).toLocaleDateString('en-IN')}
                  </p>
                </button>
              </div>
            ))}
          </div>

          {/* Message detail */}
          <div className="lg:col-span-2">
            {selected ? (
              <div className="bg-white dark:bg-dark-800 rounded-2xl border border-gray-100 dark:border-dark-700 p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">{selected.subject}</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      From <span className="font-medium text-gray-700 dark:text-gray-300">{selected.name}</span>{' '}
                      &lt;{selected.email}&gt;
                    </p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                      {new Date(selected.createdAt).toLocaleString('en-IN')}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDelete(selected._id)}
                    className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 p-1"
                  >
                    <FaTrash size={14} />
                  </button>
                </div>
                <div className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line text-sm border-t border-gray-100 dark:border-dark-700 pt-4">
                  {selected.message}
                </div>

                {/* Previous Reply */}
                {selected.reply && (
                  <div className="mt-4 p-3 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 rounded-lg">
                    <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 mb-1">
                      Your reply ({selected.repliedAt ? new Date(selected.repliedAt).toLocaleString('en-IN') : ''}):
                    </p>
                    <p className="text-sm text-emerald-800 dark:text-emerald-300 whitespace-pre-line">{selected.reply}</p>
                  </div>
                )}

                {/* Reply Form */}
                <div className="mt-4 border-t border-gray-100 dark:border-dark-700 pt-4">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-1">
                    <FaReply size={12} /> Reply to {selected.name}
                  </p>
                  <textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Type your reply..."
                    rows={3}
                    className={`${inputCls} resize-none`}
                  />
                  <button
                    onClick={handleReply}
                    disabled={replying || !replyText.trim()}
                    className="mt-2 bg-accent text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-accent-dark disabled:opacity-50"
                  >
                    {replying ? 'Sending...' : 'Send Reply'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-xl border p-6 text-center text-gray-400 dark:text-gray-500">
                Select a message to read
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
