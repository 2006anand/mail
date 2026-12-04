import React from 'react';
import {
  MailPlus,
  Mail,
  Plus,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { TaskRow } from '../components/TaskRow.jsx';
import { formatRelativeTimestamp } from '../utils/taskHelpers.js';

function getGreeting() {
  const hr = new Date().getHours();
  if (hr < 12) return 'Good morning';
  if (hr < 17) return 'Good afternoon';
  return 'Good evening';
}

function getFormattedToday() {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

function getProductivityMessage(stats) {
  if (stats.total === 0) {
    return 'Paste an email to turn announcements and deadlines into clear tasks.';
  }
  if (stats.overdueCount > 0) {
    return `You have ${stats.overdueCount} overdue ${
      stats.overdueCount === 1 ? 'task' : 'tasks'
    } that need attention first.`;
  }
  if (stats.dueTodayCount > 0 && stats.pendingTodayCount === 0) {
    return 'Everything scheduled for today is complete. Nice work.';
  }
  if (stats.pendingTodayCount > 0) {
    return `${stats.pendingTodayCount} ${
      stats.pendingTodayCount === 1 ? 'task is' : 'tasks are'
    } due today. Stay focused on what matters next.`;
  }
  if (stats.dueSoonCount > 0) {
    return `${stats.dueSoonCount} ${
      stats.dueSoonCount === 1 ? 'deadline' : 'deadlines'
    } approaching in the next 3 days.`;
  }
  return 'All caught up. Your schedule looks calm and well-organized.';
}

export function Dashboard({
  stats,
  settings,
  onNavigate,
  onNewTask,
  onToggleTask,
  onViewTask,
  onEditTask,
  onDeleteTask,
}) {
  const todayTotal = stats.dueTodayCount;
  const todayCompleted = stats.dueTodayTasks.filter(
    (t) => t.status === 'Completed'
  ).length;
  const todayRatio =
    todayTotal > 0 ? Math.round((todayCompleted / todayTotal) * 100) : 0;

  return (
    <div className="animate-page">
      <header className="page-header">
        <div>
          <div className="page-eyebrow">{getFormattedToday()}</div>
          <h1 className="page-title">
            {getGreeting()}, {settings.studentName || 'Student'}.
          </h1>
          <p className="page-subtitle">{getProductivityMessage(stats)}</p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onNewTask}
          >
            <Plus size={15} strokeWidth={1.75} />
            <span>New Task</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onNavigate('convert', { sourceMode: 'inbox' })}
          >
            <Mail size={15} strokeWidth={1.75} />
            <span>Inbox (5)</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('convert', { sourceMode: 'paste' })}
          >
            <MailPlus size={15} strokeWidth={1.75} />
            <span>Convert New Email</span>
          </button>
        </div>
      </header>

      {/* Typography-driven Minimal Statistics Strip */}
      <section className="stats-strip" aria-label="Task Summary">
        <button
          type="button"
          className="stat-cell clickable"
          onClick={() => onNavigate('all')}
        >
          <div className="stat-label">Total Tasks</div>
          <div className="stat-value">{stats.total}</div>
          <div className="stat-hint">Saved locally</div>
        </button>

        <button
          type="button"
          className="stat-cell clickable"
          onClick={() => onNavigate('pending')}
        >
          <div className="stat-label">Pending</div>
          <div className="stat-value tone-accent">{stats.pendingCount}</div>
          <div className="stat-hint">
            {stats.dueSoonCount > 0
              ? `${stats.dueSoonCount} due within 3 days`
              : 'Active items'}
          </div>
        </button>

        <button
          type="button"
          className="stat-cell clickable"
          onClick={() => onNavigate('completed')}
        >
          <div className="stat-label">Completed</div>
          <div className="stat-value tone-success">{stats.completedCount}</div>
          <div className="stat-hint">
            {stats.completedTodayCount > 0
              ? `${stats.completedTodayCount} finished today`
              : 'Finished'}
          </div>
        </button>

        <button
          type="button"
          className="stat-cell clickable"
          onClick={() => onNavigate('pending')}
        >
          <div className="stat-label">Overdue</div>
          <div
            className={`stat-value ${stats.overdueCount > 0 ? 'tone-danger' : ''}`}
          >
            {stats.overdueCount}
          </div>
          <div className="stat-hint">
            {stats.overdueCount > 0 ? 'Needs attention' : 'All on track'}
          </div>
        </button>
      </section>

      {/* Daily Overview Progress Strip */}
      <section className="daily-overview-card" aria-label="Today's Overview">
        <div className="daily-progress-top">
          <div>
            <h2 className="section-title" style={{ fontSize: 15.5 }}>
              Today&apos;s Overview
            </h2>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
              {todayTotal > 0
                ? `${todayCompleted} of ${todayTotal} ${
                    todayTotal === 1 ? 'task' : 'tasks'
                  } due today completed`
                : 'No tasks specifically due today.'}
            </p>
          </div>
          <span
            className="tabular-nums"
            style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}
          >
            {todayTotal > 0 ? `${todayRatio}%` : '—'}
          </span>
        </div>

        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={todayRatio}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className="progress-fill" style={{ width: `${todayRatio}%` }} />
        </div>

        <div className="daily-pills">
          <span className="daily-pill-item">
            Due Today: <strong>{stats.pendingTodayCount}</strong>
          </span>
          <span className="daily-pill-item">
            Overdue: <strong>{stats.overdueCount}</strong>
          </span>
          <span className="daily-pill-item">
            Completed Today: <strong>{stats.completedTodayCount}</strong>
          </span>
          <span className="daily-pill-item">
            Upcoming: <strong>{stats.upcomingTasks.length}</strong>
          </span>
        </div>
      </section>

      {stats.total === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <Sparkles size={19} strokeWidth={1.75} />
          </div>
          <div className="empty-title">Your workspace is clean and ready</div>
          <p className="empty-desc">
            Paste an assignment, internship, or workshop email to automatically extract tasks and deadlines—or add a task manually.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate('convert', { sourceMode: 'inbox' })}
            >
              <Mail size={15} strokeWidth={1.75} />
              <span>Browse Student Inbox (5)</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onNavigate('convert', { sourceMode: 'paste' })}
            >
              <MailPlus size={15} strokeWidth={1.75} />
              <span>Paste Email</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onNewTask}
            >
              <Plus size={15} strokeWidth={1.75} />
              <span>Create Task</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="dashboard-grid">
          {/* Left Column: Overdue & Upcoming Deadlines */}
          <div>
            {stats.overdueTasks.length > 0 && (
              <section className="section-block" aria-label="Overdue Tasks">
                <div className="section-header">
                  <h2 className="section-title" style={{ color: 'var(--danger)' }}>
                    <AlertCircle size={17} strokeWidth={1.75} />
                    <span>Overdue</span>
                  </h2>
                  <button
                    type="button"
                    className="section-link"
                    onClick={() => onNavigate('pending')}
                  >
                    <span>View pending</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
                <div className="task-list">
                  {stats.overdueTasks.slice(0, 4).map((task) => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      dateFormat={settings.dateFormat}
                      onToggle={onToggleTask}
                      onView={onViewTask}
                      onEdit={onEditTask}
                      onDelete={onDeleteTask}
                      showDescription={false}
                    />
                  ))}
                </div>
              </section>
            )}

            <section className="section-block" aria-label="Upcoming Deadlines">
              <div className="section-header">
                <h2 className="section-title">
                  <CalendarClock size={17} strokeWidth={1.75} />
                  <span>Upcoming Deadlines</span>
                </h2>
                <button
                  type="button"
                  className="section-link"
                  onClick={() => onNavigate('pending')}
                >
                  <span>See all</span>
                  <ArrowRight size={13} />
                </button>
              </div>

              {stats.upcomingTasks.length === 0 ? (
                <div
                  style={{
                    padding: '24px 16px',
                    borderTop: '1px solid var(--border-hairline)',
                    color: 'var(--text-tertiary)',
                    fontSize: 13.5,
                  }}
                >
                  No upcoming dated tasks. Add a deadline to track it here.
                </div>
              ) : (
                <div className="task-list">
                  {stats.upcomingTasks.slice(0, 6).map((task) => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      dateFormat={settings.dateFormat}
                      onToggle={onToggleTask}
                      onView={onViewTask}
                      onEdit={onEditTask}
                      onDelete={onDeleteTask}
                      showDescription={false}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right Column: Today's Tasks & Recent Activity */}
          <div>
            {stats.dueTodayTasks.length > 0 && (
              <section className="section-block" aria-label="Due Today">
                <div className="section-header">
                  <h2 className="section-title">
                    <CheckCircle2 size={17} strokeWidth={1.75} />
                    <span>Due Today</span>
                  </h2>
                </div>
                <div className="task-list">
                  {stats.dueTodayTasks.map((task) => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      dateFormat={settings.dateFormat}
                      onToggle={onToggleTask}
                      onView={onViewTask}
                      onEdit={onEditTask}
                      onDelete={onDeleteTask}
                      showDescription={false}
                    />
                  ))}
                </div>
              </section>
            )}

            <section className="section-block" aria-label="Recent Activity">
              <div className="section-header">
                <h2 className="section-title">Recent Activity</h2>
                <button
                  type="button"
                  className="section-link"
                  onClick={() => onNavigate('all')}
                >
                  <span>All tasks</span>
                  <ArrowRight size={13} />
                </button>
              </div>

              <div className="task-list">
                {stats.recentTasks.map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    className="task-row"
                    style={{
                      alignItems: 'center',
                      padding: '12px 8px',
                      width: '100%',
                      textAlign: 'left',
                    }}
                    onClick={() => onViewTask(task)}
                  >
                    <div className="task-row-body">
                      <div className="task-row-top">
                        <span
                          className="task-row-title"
                          style={{
                            fontSize: 14,
                            textDecoration:
                              task.status === 'Completed' ? 'line-through' : 'none',
                            color:
                              task.status === 'Completed'
                                ? 'var(--text-tertiary)'
                                : 'var(--text-primary)',
                          }}
                        >
                          {task.title}
                        </span>
                        <span
                          style={{
                            fontSize: 12,
                            color: 'var(--text-tertiary)',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {formatRelativeTimestamp(task.updatedAt)}
                        </span>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                        {task.category} · {task.status}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
