import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { useToast } from '../../hooks/useToast';
import { HiCog, HiDownload, HiDatabase, HiShieldCheck } from 'react-icons/hi';

const COLLECTIONS = ['events', 'registrations', 'team', 'gallery', 'blog', 'resources', 'contacts', 'announcements'];

export default function AdminSettings() {
  const [maintenance, setMaintenance] = useState({ enabled: false, message: '' });
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState('');
  const toast = useToast();

  useEffect(() => {
    api.get('/settings/maintenance').then((res) => setMaintenance(res.data.data)).catch(() => {});
  }, []);

  const handleMaintenanceToggle = async () => {
    setSaving(true);
    try {
      const res = await api.put('/settings/maintenance', {
        enabled: !maintenance.enabled,
        message: maintenance.message,
      });
      setMaintenance(res.data.data);
      toast.success(res.data.data.enabled ? 'Maintenance mode enabled' : 'Maintenance mode disabled');
    } catch {
      toast.error('Failed to update maintenance mode');
    } finally { setSaving(false); }
  };

  const handleMaintenanceMessage = async () => {
    setSaving(true);
    try {
      await api.put('/settings/maintenance', { enabled: maintenance.enabled, message: maintenance.message });
      toast.success('Message updated');
    } catch {
      toast.error('Failed to update message');
    } finally { setSaving(false); }
  };

  const handleExport = async (collection, format) => {
    setExporting(`${collection}-${format}`);
    try {
      const res = await api.get(`/export/${collection}?format=${format}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${collection}-export.${format === 'csv' ? 'csv' : 'json'}`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success(`${collection} exported as ${format.toUpperCase()}`);
    } catch {
      toast.error(`Failed to export ${collection}`);
    } finally { setExporting(''); }
  };

  const handleFullBackup = async () => {
    setExporting('full');
    try {
      const res = await api.get('/export/backup/all', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `sdc-full-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('Full backup downloaded');
    } catch {
      toast.error('Failed to create backup');
    } finally { setExporting(''); }
  };

  const cardCls = 'bg-white dark:bg-dark-800 rounded-2xl border border-gray-100 dark:border-dark-700 p-6';
  const inputCls = 'w-full border border-gray-200 dark:border-dark-600 bg-white dark:bg-dark-700 text-gray-900 dark:text-gray-100 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-colors';

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Maintenance Mode */}
      <div className={cardCls}>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
            <HiCog className="w-5 h-5 text-amber-500" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white">Maintenance Mode</h3>
            <p className="text-xs text-gray-500">Temporarily disable public access to the website</p>
          </div>
        </div>

        <div className="flex items-center justify-between mb-4 p-3 rounded-xl bg-gray-50 dark:bg-dark-700">
          <div>
            <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
              Status: <span className={maintenance.enabled ? 'text-red-500' : 'text-green-500'}>{maintenance.enabled ? 'Enabled' : 'Disabled'}</span>
            </p>
          </div>
          <button
            onClick={handleMaintenanceToggle}
            disabled={saving}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              maintenance.enabled
                ? 'bg-green-500 text-white hover:bg-green-600'
                : 'bg-red-500 text-white hover:bg-red-600'
            } disabled:opacity-50`}
          >
            {saving ? 'Saving...' : maintenance.enabled ? 'Disable' : 'Enable'}
          </button>
        </div>

        <div>
          <label className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1 block">Maintenance Message</label>
          <textarea
            value={maintenance.message}
            onChange={(e) => setMaintenance((m) => ({ ...m, message: e.target.value }))}
            rows={2}
            className={inputCls}
          />
          <button
            onClick={handleMaintenanceMessage}
            disabled={saving}
            className="mt-2 bg-accent text-white px-4 py-1.5 rounded-xl text-xs font-medium hover:bg-accent-dark disabled:opacity-50 transition-colors"
          >
            Save Message
          </button>
        </div>
      </div>

      {/* Data Export */}
      <div className={cardCls}>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
            <HiDownload className="w-5 h-5 text-blue-500" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white">Data Export</h3>
            <p className="text-xs text-gray-500">Export individual collections as CSV or JSON</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {COLLECTIONS.map((col) => (
            <div key={col} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-dark-700">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300 capitalize">{col}</span>
              <div className="flex gap-2">
                <button
                  onClick={() => handleExport(col, 'csv')}
                  disabled={exporting === `${col}-csv`}
                  className="text-xs bg-white dark:bg-dark-600 border border-gray-200 dark:border-dark-500 px-2.5 py-1 rounded-lg hover:border-accent hover:text-accent transition-colors disabled:opacity-50"
                >
                  CSV
                </button>
                <button
                  onClick={() => handleExport(col, 'json')}
                  disabled={exporting === `${col}-json`}
                  className="text-xs bg-white dark:bg-dark-600 border border-gray-200 dark:border-dark-500 px-2.5 py-1 rounded-lg hover:border-accent hover:text-accent transition-colors disabled:opacity-50"
                >
                  JSON
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Full Backup */}
      <div className={cardCls}>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
            <HiDatabase className="w-5 h-5 text-emerald-500" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white">Full Backup</h3>
            <p className="text-xs text-gray-500">Download complete database backup as JSON</p>
          </div>
        </div>
        <button
          onClick={handleFullBackup}
          disabled={exporting === 'full'}
          className="bg-emerald-500 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-emerald-600 disabled:opacity-50 transition-colors flex items-center gap-2"
        >
          <HiDatabase className="w-4 h-4" />
          {exporting === 'full' ? 'Creating Backup...' : 'Download Full Backup'}
        </button>
      </div>
    </div>
  );
}
