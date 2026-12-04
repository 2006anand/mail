import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Plus,
  MailPlus,
  ListTodo,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { CATEGORIES } from '../utils/categoryDetector.js';
import { PRIORITIES } from '../utils/priorityDetector.js';
import {
  isTaskOverdue,
  isTaskDueToday,
  getDaysUntilDeadline,
  sortTasks,
} from '../utils/taskHelpers.js';
import { TaskRow } from '../components/TaskRow.jsx';

export function TaskManagementPage({
  mode, // 'all' | 'pending' | 'completed'
  tasks,
  settings,
  onNewTask,
  onNavigate,
  onToggleTask,
  onViewTask,
  onEditTask,
  onDeleteTask,
}) {
  const [sectionTab, setSectionTab] = useState(
    mode === 'pending' ? 'pending' : mode === 'completed' ? 'completed' : 'all'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('deadline');

  // Keep section tab aligned when user switches sidebar item
  useEffect(() => {
    if (mode === 'pending') setSectionTab('pending');
    else if (mode === 'completed') setSectionTab('completed');
    else setSectionTab('all');
    setStatusFilter('All');
  }, [mode]);

  const now = new Date();

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = tasks.filter((task) => {
      // Section tab filter
      if (sectionTab === 'pending' && task.status !== 'Pending') return false;
      if (sectionTab === 'completed' && task.status !== 'Completed') return false;
      if (sectionTab === 'overdue' && !isTaskOverdue(task, now)) return false;
      if (sectionTab === 'today' && !isTaskDueToday(task, now)) return false;
      if (sectionTab === 'upcoming') {
        if (task.status !== 'Pending') return false;
        const diff = getDaysUntilDeadline(task.deadline, now);
        if (diff === null || diff < 0) return false;
      }

      // Toolbar filters
      if (categoryFilter !== 'All' && task.category !== categoryFilter) return false;
      if (priorityFilter !== 'All' && task.priority !== priorityFilter) return false;
      if (statusFilter !== 'All' && task.status !== statusFilter) return false;

      if (q) {
        const matchTitle = task.title.toLowerCase().includes(q);
        const matchDesc = (task.description || '').toLowerCase().includes(q);
        const matchSubject = (task.sourceSubject || '').toLowerCase().includes(q);
        if (!matchTitle && !matchDesc && !matchSubject) return false;
      }

      return true;
    });

    return sortTasks(list, sortBy);
  }, [
    tasks,
    sectionTab,
    searchQuery,
    categoryFilter,
    priorityFilter,
    statusFilter,
    sortBy,
  ]);

  const pageMeta =
    mode === 'pending'
      ? {
          eyebrow: 'Active Reminders',
          title: 'Pending Tasks',
          subtitle: 'Focus on upcoming submissions, registrations, and overdue items.',
          icon: Clock,
        }
      : mode === 'completed'
      ? {
          eyebrow: 'Archive',
          title: 'Completed Tasks',
          subtitle: 'Tasks you have finished. Reopen any item if needed.',
          icon: CheckCircle2,
        }
      : {
          eyebrow: 'Task Manager',
          title: 'All Tasks',
          subtitle: 'Search, filter, and organize everything converted from your emails.',
          icon: ListTodo,
        };

  const EmptyIcon = pageMeta.icon;

  return (
    <div className="animate-page">
      <header className="page-header">
        <div>
          <div className="page-eyebrow">{pageMeta.eyebrow}</div>
          <h1 className="page-title">{pageMeta.title}</h1>
          <p className="page-subtitle">{pageMeta.subtitle}</p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onNavigate('convert')}
          >
            <MailPlus size={15} strokeWidth={1.75} />
            <span>Convert Email</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={onNewTask}
          >
            <Plus size={15} strokeWidth={1.75} />
            <span>New Task</span>
          </button>
        </div>
      </header>

      {/* Section tabs */}
      {mode === 'all' && (
        <div className="segmented-tabs" role="tablist" aria-label="Task Views">
          {[
            { id: 'all', label: 'All' },
            { id: 'pending', label: 'Pending' },
            { id: 'today', label: "Today's Tasks" },
            { id: 'overdue', label: 'Overdue' },
            { id: 'upcoming', label: 'Upcoming' },
            { id: 'completed', label: 'Completed' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={sectionTab === tab.id}
              className={`segmented-tab ${sectionTab === tab.id ? 'active' : ''}`}
              onClick={() => setSectionTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {mode === 'pending' && (
        <div className="segmented-tabs" role="tablist" aria-label="Pending Views">
          {[
            { id: 'pending', label: 'All Pending' },
            { id: 'overdue', label: 'Overdue' },
            { id: 'today', label: 'Due Today' },
            { id: 'upcoming', label: 'Upcoming' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={sectionTab === tab.id}
              className={`segmented-tab ${sectionTab === tab.id ? 'active' : ''}`}
              onClick={() => setSectionTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* Search, Filters & Sort */}
      <div className="filter-bar">
        <div className="search-box">
          <Search size={15} className="search-box-icon" />
          <input
            type="text"
            className="input"
            placeholder="Search by task title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search tasks by title"
          />
        </div>

        <select
          className="select filter-select"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter by category"
        >
          <option value="All">All Categories</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          className="select filter-select"
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          aria-label="Filter by priority"
        >
          <option value="All">All Priorities</option>
          {PRIORITIES.map((pri) => (
            <option key={pri} value={pri}>
              {pri} Priority
            </option>
          ))}
        </select>

        {mode === 'all' && sectionTab === 'all' && (
          <select
            className="select filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Completed">Completed</option>
          </select>
        )}

        <select
          className="select filter-select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort tasks"
        >
          <option value="deadline">Nearest Deadline</option>
          <option value="newest">Newest First</option>
          <option value="priority">Highest Priority</option>
        </select>
      </div>

      {/* Task List */}
      {filteredTasks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <EmptyIcon size={19} strokeWidth={1.75} />
          </div>
          <div className="empty-title">
            {tasks.length === 0 ? 'No tasks yet' : 'No matching tasks'}
          </div>
          <p className="empty-desc">
            {tasks.length === 0
              ? 'Convert an email or add your first task manually to start tracking deadlines.'
              : 'Try adjusting your search or filter selections.'}
          </p>
          {tasks.length === 0 && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onNavigate('convert')}
            >
              <MailPlus size={14} />
              <span>Convert Email</span>
            </button>
          )}
        </div>
      ) : (
        <div className="task-list">
          {filteredTasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              dateFormat={settings.dateFormat}
              onToggle={onToggleTask}
              onView={onViewTask}
              onEdit={onEditTask}
              onDelete={onDeleteTask}
            />
          ))}
        </div>
      )}
    </div>
  );
}
