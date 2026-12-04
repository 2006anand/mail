import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Briefcase,
  GraduationCap,
  CalendarDays,
  Users,
  Layers,
  Plus,
} from 'lucide-react';
import { CATEGORIES } from '../utils/categoryDetector.js';
import { isTaskOverdue, sortTasks } from '../utils/taskHelpers.js';
import { TaskRow } from '../components/TaskRow.jsx';

const CATEGORY_ICONS = {
  Academics: BookOpen,
  Placements: Briefcase,
  Internships: GraduationCap,
  Events: CalendarDays,
  Clubs: Users,
  Others: Layers,
};

export function Categories({
  tasks,
  settings,
  onNewTask,
  onToggleTask,
  onViewTask,
  onEditTask,
  onDeleteTask,
}) {
  const [selectedCategory, setSelectedCategory] = useState('Academics');
  const now = new Date();

  const categorySummary = useMemo(() => {
    return CATEGORIES.map((cat) => {
      const catTasks = tasks.filter((t) => t.category === cat);
      const pending = catTasks.filter((t) => t.status === 'Pending');
      const overdue = pending.filter((t) => isTaskOverdue(t, now));
      return {
        name: cat,
        total: catTasks.length,
        pending: pending.length,
        overdue: overdue.length,
      };
    });
  }, [tasks]);

  const visibleTasks = useMemo(() => {
    return sortTasks(
      tasks.filter((t) => t.category === selectedCategory),
      'deadline'
    );
  }, [tasks, selectedCategory]);

  return (
    <div className="animate-page">
      <header className="page-header">
        <div>
          <div className="page-eyebrow">Organization</div>
          <h1 className="page-title">Categories</h1>
          <p className="page-subtitle">
            Tasks are automatically grouped into student life categories and can be adjusted anytime.
          </p>
        </div>

        <div className="header-actions">
          <button type="button" className="btn btn-primary" onClick={onNewTask}>
            <Plus size={15} strokeWidth={1.75} />
            <span>New Task</span>
          </button>
        </div>
      </header>

      <div className="categories-grid" role="tablist" aria-label="Task Categories">
        {categorySummary.map((cat) => {
          const Icon = CATEGORY_ICONS[cat.name] || Layers;
          const isSelected = selectedCategory === cat.name;
          return (
            <button
              key={cat.name}
              type="button"
              role="tab"
              aria-selected={isSelected}
              className={`category-tile ${isSelected ? 'selected' : ''}`}
              onClick={() => setSelectedCategory(cat.name)}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 12,
                }}
              >
                <span
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: '50%',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: isSelected
                      ? 'var(--accent)'
                      : 'var(--bg-secondary)',
                    color: isSelected ? '#ffffff' : 'var(--text-primary)',
                    transition: 'background-color 160ms ease, color 160ms ease',
                  }}
                >
                  <Icon size={16} strokeWidth={1.85} />
                </span>
                <span
                  className="tabular-nums"
                  style={{
                    fontSize: 22,
                    fontWeight: 600,
                    letterSpacing: '-0.02em',
                    color: 'var(--text-primary)',
                  }}
                >
                  {cat.total}
                </span>
              </div>
              <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)' }}>
                {cat.name}
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                {cat.pending} pending
                {cat.overdue > 0 ? ` · ${cat.overdue} overdue` : ''}
              </div>
            </button>
          );
        })}
      </div>

      <section aria-label={`${selectedCategory} Tasks`}>
        <div className="section-header">
          <h2 className="section-title">
            {selectedCategory}
            <span className="badge badge-neutral tabular-nums">
              {visibleTasks.length}
            </span>
          </h2>
        </div>

        {visibleTasks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-title">No tasks in {selectedCategory}</div>
            <p className="empty-desc">
              Tasks extracted from emails matching {selectedCategory.toLowerCase()} keywords will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="task-list">
            {visibleTasks.map((task) => (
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
      </section>
    </div>
  );
}
