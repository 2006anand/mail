import React, { useRef, useState } from 'react';
import {
  Download,
  Upload,
  Trash2,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import {
  serializeTasksExport,
  parseTasksImport,
} from '../utils/storage.js';
import { ConfirmModal } from '../components/Modals.jsx';

export function Settings({
  tasks,
  settings,
  onUpdateSettings,
  onImportTasks,
  onResetAllData,
  onNotify,
}) {
  const fileInputRef = useRef(null);
  const [importError, setImportError] = useState('');
  const [importMode, setImportMode] = useState('merge');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const handleExport = () => {
    const json = serializeTasksExport(tasks);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `mailtask-backup-${dateStamp}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onNotify('Exported tasks as JSON');
  };

  const handleImportFile = async (e) => {
    setImportError('');
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const result = parseTasksImport(text);
      if (!result.ok) {
        setImportError(result.error);
        return;
      }
      onImportTasks(result.tasks, importMode);
      onNotify(
        `Imported ${result.tasks.length} ${
          result.tasks.length === 1 ? 'task' : 'tasks'
        }`
      );
    } catch {
      setImportError('Failed to read the selected file.');
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="animate-page">
      <header className="page-header">
        <div>
          <div className="page-eyebrow">Preferences &amp; Data</div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">
            Customize how dates and surfaces appear, and manage your local task backups.
          </p>
        </div>
      </header>

      {/* Personalization */}
      <h2 className="section-title" style={{ marginBottom: 12 }}>
        Preferences
      </h2>
      <div className="settings-group">
        <div className="settings-row">
          <div className="settings-row-info">
            <h3>Display Name</h3>
            <p>Used for the greeting on your Overview page.</p>
          </div>
          <div style={{ width: 220 }}>
            <input
              type="text"
              className="input"
              value={settings.studentName}
              maxLength={40}
              placeholder="Student"
              onChange={(e) => onUpdateSettings({ studentName: e.target.value })}
              aria-label="Display Name"
            />
          </div>
        </div>

        <div className="settings-row">
          <div className="settings-row-info">
            <h3>Date Format</h3>
            <p>Choose how deadlines are displayed across MailTask.</p>
          </div>
          <div style={{ width: 220 }}>
            <select
              className="select"
              value={settings.dateFormat}
              onChange={(e) => onUpdateSettings({ dateFormat: e.target.value })}
              aria-label="Date Format"
            >
              <option value="DD MMM YYYY">5 Dec 2026</option>
              <option value="MMM D, YYYY">Dec 5, 2026</option>
              <option value="DD/MM/YYYY">05/12/2026</option>
              <option value="MM/DD/YYYY">12/05/2026</option>
              <option value="YYYY-MM-DD">2026-12-05</option>
            </select>
          </div>
        </div>

        <div className="settings-row">
          <div className="settings-row-info">
            <h3>Surface Tone</h3>
            <p>Switch between crisp Pure White and subtle Warm Off-White.</p>
          </div>
          <div style={{ width: 220 }}>
            <select
              className="select"
              value={settings.surfaceTheme}
              onChange={(e) => onUpdateSettings({ surfaceTheme: e.target.value })}
              aria-label="Surface Tone"
            >
              <option value="pure">Pure White</option>
              <option value="warm">Warm Off-White</option>
            </select>
          </div>
        </div>
      </div>

      {/* Gmail Integration */}
      <h2 className="section-title" style={{ marginBottom: 12 }}>
        Gmail Integration
      </h2>
      <div className="settings-group">
        <div className="settings-row">
          <div className="settings-row-info">
            <h3>Default Gmail Address</h3>
            <p>Pre-fills your Google account hint when connecting Gmail.</p>
          </div>
          <div style={{ width: '100%', maxWidth: 360 }}>
            <input
              type="email"
              className="input"
              value={settings.gmailAddress || ''}
              placeholder="student@gmail.com"
              onChange={(e) => onUpdateSettings({ gmailAddress: e.target.value })}
              aria-label="Default Gmail Address"
            />
          </div>
        </div>

        <div className="settings-row">
          <div className="settings-row-info">
            <h3>Google OAuth Client ID</h3>
            <p>
              {import.meta.env?.VITE_GOOGLE_CLIENT_ID
                ? 'Configured via VITE_GOOGLE_CLIENT_ID environment variable.'
                : 'Optional override for read-only browser Gmail access.'}
            </p>
          </div>
          {import.meta.env?.VITE_GOOGLE_CLIENT_ID ? (
            <span className="badge badge-success">Configured via .env</span>
          ) : (
            <div style={{ width: '100%', maxWidth: 360 }}>
              <input
                type="text"
                className="input"
                value={settings.googleClientId || ''}
                placeholder="1234567890-abc.apps.googleusercontent.com"
                onChange={(e) => onUpdateSettings({ googleClientId: e.target.value })}
                aria-label="Google OAuth Client ID"
              />
            </div>
          )}
        </div>

        <div className="settings-row">
          <div className="settings-row-info">
            <h3>Auto-Fetch Gmail on Startup</h3>
            <p>Automatically load your inbox when opening MailTask while signed in.</p>
          </div>
          <div style={{ width: '100%', maxWidth: 220 }}>
            <select
              className="select"
              value={settings.gmailAutoSync ? 'enabled' : 'disabled'}
              onChange={(e) =>
                onUpdateSettings({ gmailAutoSync: e.target.value === 'enabled' })
              }
              aria-label="Auto-Fetch Gmail on Startup"
            >
              <option value="enabled">Enabled</option>
              <option value="disabled">Manual only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Data Management */}
      <h2 className="section-title" style={{ marginBottom: 12 }}>
        Data Management
      </h2>

      {importError && (
        <div className="alert-banner alert-danger" role="alert">
          <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>{importError}</span>
        </div>
      )}

      <div className="settings-group">
        <div className="settings-row">
          <div className="settings-row-info">
            <h3>Export Tasks as JSON</h3>
            <p>
              Download a backup of all {tasks.length}{' '}
              {tasks.length === 1 ? 'task' : 'tasks'} stored in this browser.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleExport}
          >
            <Download size={15} strokeWidth={1.75} />
            <span>Export JSON</span>
          </button>
        </div>

        <div className="settings-row">
          <div className="settings-row-info">
            <h3>Import Tasks from JSON</h3>
            <p>Restore tasks from a previously exported MailTask JSON file.</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <select
              className="select"
              style={{ width: 'auto' }}
              value={importMode}
              onChange={(e) => setImportMode(e.target.value)}
              aria-label="Import mode"
            >
              <option value="merge">Merge with existing</option>
              <option value="replace">Replace existing</option>
            </select>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              style={{ display: 'none' }}
              onChange={handleImportFile}
            />
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={15} strokeWidth={1.75} />
              <span>Import JSON</span>
            </button>
          </div>
        </div>

        <div className="settings-row">
          <div className="settings-row-info">
            <h3>Clear Application Data</h3>
            <p>Permanently remove all tasks and reset preferences in Local Storage.</p>
          </div>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => setConfirmClearOpen(true)}
          >
            <Trash2 size={15} strokeWidth={1.75} />
            <span>Clear All Data</span>
          </button>
        </div>
      </div>

      {/* Privacy & Application Info */}
      <h2 className="section-title" style={{ marginBottom: 12 }}>
        Privacy &amp; About MailTask
      </h2>
      <div className="settings-group">
        <div className="settings-row">
          <div className="settings-row-info">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <ShieldCheck size={16} style={{ color: 'var(--success)' }} />
              <span>Local Browser Processing</span>
            </h3>
              <p>
              Email extraction runs locally in your browser using deterministic JavaScript rules, regular expressions, and Chrono-node date parsing. When Gmail Fetch is used, messages are read directly via Google&apos;s read-only OAuth API into your browser with zero external AI/LLM APIs or backend servers.
            </p>
          </div>
        </div>

        <div className="settings-row">
          <div className="settings-row-info">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <CheckCircle2 size={16} style={{ color: 'var(--accent)' }} />
              <span>MailTask v1.0</span>
            </h3>
            <p>Your Emails. Your Tasks. Your Deadlines.</p>
          </div>
          <span className="badge badge-neutral">Offline Ready</span>
        </div>
      </div>

      <ConfirmModal
        isOpen={confirmClearOpen}
        title="Clear all MailTask data?"
        message="This will permanently delete all saved tasks and reset your preferences in this browser. This action cannot be undone."
        confirmLabel="Clear Everything"
        onCancel={() => setConfirmClearOpen(false)}
        onConfirm={() => {
          onResetAllData();
          setConfirmClearOpen(false);
          onNotify('All application data cleared');
        }}
      />
    </div>
  );
}
