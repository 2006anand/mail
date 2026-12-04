import React from 'react';
import { Check, Calendar, Pencil, Trash2, Mail } from 'lucide-react';
import {
  formatDeadline,
  getDeadlineAlert,
  getDisplayKeyPoints,
} from '../utils/taskHelpers.js';
import { PriorityBadge, CategoryBadge, DeadlineBadge } from './Badges.jsx';

export function TaskRow({
  task,
  dateFormat,
  onToggle,
  onView,
  onEdit,
  onDelete,
  showDescription = true,
}) {
  const isCompleted = task.status === 'Completed';
  const alert = getDeadlineAlert(task);

  const visibleKeyPoints = getDisplayKeyPoints(task, { excludeEmailLabel: true });

  return (
    <div className={`task-row ${isCompleted ? 'completed' : ''}`}>
      <button
        type="button"
        className={`check-circle ${isCompleted ? 'checked' : ''}`}
        onClick={() => onToggle(task.id)}
        aria-label={isCompleted ? `Reopen "${task.title}"` : `Mark "${task.title}" as completed`}
        title={isCompleted ? 'Reopen task' : 'Mark as completed'}
      >
        {isCompleted && <Check size={12} strokeWidth={2.5} />}
      </button>

      <button
        type="button"
        className="task-row-body task-row-trigger"
        onClick={() => onView?.(task)}
        aria-label={`View details for "${task.title}"`}
      >
        <div className="task-row-top">
          <span className="task-row-title">{task.title}</span>
        </div>

        {showDescription && visibleKeyPoints.length > 0 && (
          <ul className="task-keypoints-list">
            {visibleKeyPoints.map((pt, idx) => (
              <li key={idx} className="task-keypoint-item">
                <span className="keypoint-label">{pt.label}:</span>{' '}
                <span>{pt.text}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="task-row-meta">
          <CategoryBadge category={task.category} />
          <span className="meta-dot" aria-hidden="true" />
          <PriorityBadge priority={task.priority} />
          <span className="meta-dot" aria-hidden="true" />

          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              color:
                alert.code === 'overdue'
                  ? 'var(--danger)'
                  : alert.code === 'due_today'
                  ? 'var(--warning)'
                  : 'var(--text-secondary)',
            }}
            className="tabular-nums"
          >
            <Calendar size={12} strokeWidth={1.75} />
            {formatDeadline(task.deadline, dateFormat)}
          </span>

          {alert.code !== 'none' && alert.code !== 'upcoming' && (
            <DeadlineBadge alert={alert} />
          )}

          {task.sourceSubject && (
            <>
              <span className="meta-dot" aria-hidden="true" />
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  color: 'var(--text-tertiary)',
                  maxWidth: 240,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
                title={`From email: ${task.sourceSubject}`}
              >
                <Mail size={11.5} strokeWidth={1.75} />
                {task.sourceSubject}
              </span>
            </>
          )}
        </div>
      </button>

      <div className="task-row-actions">
        <button
          type="button"
          className="icon-btn"
          onClick={() => onEdit(task)}
          aria-label={`Edit "${task.title}"`}
          title="Edit task"
        >
          <Pencil size={14} strokeWidth={1.75} />
        </button>
        <button
          type="button"
          className="icon-btn danger"
          onClick={() => onDelete(task)}
          aria-label={`Delete "${task.title}"`}
          title="Delete task"
        >
          <Trash2 size={14} strokeWidth={1.75} />
        </button>
      </div>
    </div>
  );
}
