import React from 'react';
import {
  LayoutGrid,
  MailPlus,
  ListTodo,
  Clock,
  CheckCircle2,
  FolderKanban,
  Settings,
  ShieldCheck,
  MailCheck,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'convert', label: 'Convert Email', icon: MailPlus },
  { id: 'all', label: 'All Tasks', icon: ListTodo },
  { id: 'pending', label: 'Pending Tasks', icon: Clock },
  { id: 'completed', label: 'Completed Tasks', icon: CheckCircle2 },
  { id: 'categories', label: 'Categories', icon: FolderKanban },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({
  activePage,
  onNavigate,
  stats,
  isOpen,
  onClose,
}) {
  const getCount = (id) => {
    switch (id) {
      case 'all':
        return stats.total;
      case 'pending':
        return stats.pendingCount;
      case 'completed':
        return stats.completedCount;
      default:
        return null;
    }
  };

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Primary Navigation">
        <div className="sidebar-brand">
          <div className="brand-mark" aria-hidden="true">
            <MailCheck size={16} strokeWidth={2} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="brand-title">MailTask</div>
            <div className="brand-subtitle">Your Emails. Your Tasks.</div>
          </div>
          {isOpen && (
            <button
              type="button"
              className="icon-btn"
              onClick={onClose}
              aria-label="Close navigation"
            >
              <X size={16} strokeWidth={1.75} />
            </button>
          )}
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Workspace</div>
          {NAV_ITEMS.slice(0, 2).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${activePage === item.id ? 'active' : ''}`}
                onClick={() => {
                  onNavigate(item.id);
                  onClose();
                }}
              >
                <span className="nav-item-left">
                  <Icon className="nav-icon" size={17} strokeWidth={1.75} />
                  <span>{item.label}</span>
                </span>
              </button>
            );
          })}

          <div className="nav-section-label">Tasks</div>
          {NAV_ITEMS.slice(2, 6).map((item) => {
            const Icon = item.icon;
            const count = getCount(item.id);
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${activePage === item.id ? 'active' : ''}`}
                onClick={() => {
                  onNavigate(item.id);
                  onClose();
                }}
              >
                <span className="nav-item-left">
                  <Icon className="nav-icon" size={17} strokeWidth={1.75} />
                  <span>{item.label}</span>
                </span>
                {count !== null && count > 0 && (
                  <span className="nav-count">{count}</span>
                )}
              </button>
            );
          })}

          <div className="nav-section-label">Preferences</div>
          {NAV_ITEMS.slice(6).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${activePage === item.id ? 'active' : ''}`}
                onClick={() => {
                  onNavigate(item.id);
                  onClose();
                }}
              >
                <span className="nav-item-left">
                  <Icon className="nav-icon" size={17} strokeWidth={1.75} />
                  <span>{item.label}</span>
                </span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="privacy-pill">
            <ShieldCheck size={15} strokeWidth={1.75} style={{ flexShrink: 0 }} />
            <span>100% local processing. Saved in your browser.</span>
          </div>
        </div>
      </aside>
    </>
  );
}
