import React, { useState, useEffect } from 'react';
import {
  Menu,
  MailCheck,
  CheckCircle2,
  LayoutGrid,
  MailPlus,
  ListTodo,
  FolderKanban,
  Settings as SettingsIcon,
} from 'lucide-react';
import { useTasks } from './hooks/useTasks.js';
import { Sidebar } from './components/Sidebar.jsx';
import { TaskModal, ConfirmModal } from './components/Modals.jsx';
import {
  createEmptyGmailSession,
  loadGmailSession,
  saveGmailSession,
  clearGmailSession,
  isValidGoogleClientId,
  requestGmailAccessToken,
  fetchGmailProfile,
  fetchRecentGmailMessages,
} from './utils/gmailClient.js';
import { Dashboard } from './pages/Dashboard.jsx';
import { ConvertEmail } from './pages/ConvertEmail.jsx';
import { TaskManagementPage } from './pages/TaskManagementPage.jsx';
import { Categories } from './pages/Categories.jsx';
import { Settings } from './pages/Settings.jsx';

export default function App() {
  const {
    tasks,
    settings,
    stats,
    addTask,
    addMultipleTasks,
    updateTask,
    toggleTaskStatus,
    deleteTask,
    importTasks,
    updateSettings,
    resetAllData,
  } = useTasks();

  const [activePage, setActivePage] = useState('overview');
  const [convertInitialMode, setConvertInitialMode] = useState('paste');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Task create/edit modal state
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  // Delete confirmation modal state
  const [deletingTask, setDeletingTask] = useState(null);

  // Toast feedback banner
  const [toastMessage, setToastMessage] = useState('');

  // Gmail OAuth session (persisted for token lifetime ~1h so refreshes stay connected)
  const [gmailSession, setGmailSession] = useState(() => loadGmailSession());

  useEffect(() => {
    if (gmailSession?.accessToken) {
      saveGmailSession(gmailSession);
    } else {
      clearGmailSession();
    }
  }, [gmailSession?.accessToken, gmailSession?.emailAddress, gmailSession?.expiresAt]);

  // On app startup, auto-fetch Gmail inbox if session is active (or silently renew if enabled)
  useEffect(() => {
    if (!settings.gmailAutoSync) return;
    let cancelled = false;

    async function startupSync() {
      const clientId = (
        import.meta.env?.VITE_GOOGLE_CLIENT_ID ||
        settings.googleClientId ||
        ''
      ).trim();

      if (gmailSession?.accessToken) {
        if (gmailSession.messages && gmailSession.messages.length > 0) return;
        try {
          const { messages, nextPageToken } = await fetchRecentGmailMessages(
            gmailSession.accessToken,
            {
              query: 'in:inbox',
              maxResults: 20,
            }
          );
          if (!cancelled) {
            setGmailSession((prev) => ({
              ...prev,
              messages,
              nextPageToken,
            }));
          }
        } catch {
          // Token may have been revoked externally; clear quietly
          if (!cancelled) {
            setGmailSession(createEmptyGmailSession());
          }
        }
        return;
      }

      if (isValidGoogleClientId(clientId) && settings.gmailAddress) {
        try {
          const { accessToken, expiresAt } = await requestGmailAccessToken({
            clientId,
            loginHint: settings.gmailAddress,
            silent: true,
          });
          const [profile, page] = await Promise.all([
            fetchGmailProfile(accessToken),
            fetchRecentGmailMessages(accessToken, { query: 'in:inbox', maxResults: 20 }),
          ]);
          if (!cancelled) {
            setGmailSession({
              accessToken,
              emailAddress: profile.emailAddress || settings.gmailAddress,
              expiresAt,
              messages: page.messages,
              nextPageToken: page.nextPageToken,
            });
          }
        } catch {
          // Silent OAuth requires an interactive click if consent/cookie isn't active; fail quietly
        }
      }
    }

    startupSync();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute(
      'data-surface',
      settings.surfaceTheme === 'warm' ? 'warm' : 'pure'
    );
  }, [settings.surfaceTheme]);

  useEffect(() => {
    if (!toastMessage) return undefined;
    const timer = setTimeout(() => setToastMessage(''), 3000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const notify = (msg) => {
    setToastMessage(msg);
  };

  const handleOpenNewTask = () => {
    setEditingTask(null);
    setTaskModalOpen(true);
  };

  const handleOpenEditTask = (task) => {
    setEditingTask(task);
    setTaskModalOpen(true);
  };

  const handleSaveTaskModal = (fields) => {
    if (editingTask) {
      updateTask(editingTask.id, fields);
      notify('Task updated');
    } else {
      addTask(fields);
      notify('Task created');
    }
  };

  const handleConfirmDelete = () => {
    if (!deletingTask) return;
    deleteTask(deletingTask.id);
    setDeletingTask(null);
    notify('Task deleted');
  };

  const handleNavigate = (pageId, options = {}) => {
    if (pageId === 'convert' && options.sourceMode) {
      setConvertInitialMode(options.sourceMode);
    } else if (pageId === 'convert') {
      setConvertInitialMode('paste');
    }
    setActivePage(pageId);
  };

  const renderPage = () => {
    switch (activePage) {
      case 'overview':
        return (
          <Dashboard
            stats={stats}
            settings={settings}
            gmailSession={gmailSession}
            onNavigate={handleNavigate}
            onNewTask={handleOpenNewTask}
            onToggleTask={toggleTaskStatus}
            onEditTask={handleOpenEditTask}
            onDeleteTask={setDeletingTask}
          />
        );
      case 'convert':
        return (
          <ConvertEmail
            initialMode={convertInitialMode}
            settings={settings}
            gmailSession={gmailSession}
            onUpdateSettings={updateSettings}
            onSetGmailSession={setGmailSession}
            onSaveTasks={addMultipleTasks}
            onNotify={notify}
            onNavigate={handleNavigate}
          />
        );
      case 'all':
      case 'pending':
      case 'completed':
        return (
          <TaskManagementPage
            mode={activePage}
            tasks={tasks}
            settings={settings}
            onNewTask={handleOpenNewTask}
            onNavigate={setActivePage}
            onToggleTask={toggleTaskStatus}
            onEditTask={handleOpenEditTask}
            onDeleteTask={setDeletingTask}
          />
        );
      case 'categories':
        return (
          <Categories
            tasks={tasks}
            settings={settings}
            onNewTask={handleOpenNewTask}
            onToggleTask={toggleTaskStatus}
            onEditTask={handleOpenEditTask}
            onDeleteTask={setDeletingTask}
          />
        );
      case 'settings':
        return (
          <Settings
            tasks={tasks}
            settings={settings}
            onUpdateSettings={updateSettings}
            onImportTasks={importTasks}
            onResetAllData={() => {
              resetAllData();
              setGmailSession(createEmptyGmailSession());
            }}
            onNotify={notify}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        stats={stats}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="main-area">
        <div className="mobile-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={20} strokeWidth={1.75} />
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div className="brand-mark" style={{ width: 26, height: 26 }}>
                <MailCheck size={14} strokeWidth={2} />
              </div>
              <span style={{ fontWeight: 600, fontSize: 15 }}>MailTask</span>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => setActivePage('convert')}
          >
            Convert Email
          </button>
        </div>

        <main className="main-content">{renderPage()}</main>

        {/* Compact iOS-inspired bottom navigation bar on mobile */}
        <nav className="mobile-tabbar" aria-label="Mobile Navigation">
          {[
            { id: 'overview', label: 'Overview', icon: LayoutGrid },
            { id: 'convert', label: 'Convert', icon: MailPlus },
            { id: 'all', label: 'Tasks', icon: ListTodo },
            { id: 'categories', label: 'Categories', icon: FolderKanban },
            { id: 'settings', label: 'Settings', icon: SettingsIcon },
          ].map((item) => {
            const Icon = item.icon;
            const isActive =
              activePage === item.id ||
              (item.id === 'all' &&
                ['pending', 'completed'].includes(activePage));
            return (
              <button
                key={item.id}
                type="button"
                className={`mobile-tab-btn ${isActive ? 'active' : ''}`}
                onClick={() => handleNavigate(item.id)}
              >
                <Icon size={19} strokeWidth={isActive ? 2.1 : 1.75} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <TaskModal
        isOpen={taskModalOpen}
        initialTask={editingTask}
        onClose={() => {
          setTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTaskModal}
      />

      <ConfirmModal
        isOpen={Boolean(deletingTask)}
        title="Delete task?"
        message={
          deletingTask
            ? `Are you sure you want to permanently delete "${deletingTask.title}"?`
            : ''
        }
        confirmLabel="Delete Task"
        onCancel={() => setDeletingTask(null)}
        onConfirm={handleConfirmDelete}
      />

      {toastMessage && (
        <div className="toast-banner" role="status" aria-live="polite">
          <CheckCircle2 size={15} style={{ color: '#4cd964' }} />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
