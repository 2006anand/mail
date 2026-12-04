import React, { useState, useEffect } from 'react';
import {
  X,
  AlertTriangle,
  Calendar,
  Mail,
  CheckCircle2,
  RotateCcw,
  Pencil,
  Trash2,
  Clock,
} from 'lucide-react';
import { CATEGORIES } from '../utils/categoryDetector.js';
import { PRIORITIES } from '../utils/priorityDetector.js';
import { formatDeadline, getDeadlineAlert } from '../utils/taskHelpers.js';
import { PriorityBadge, CategoryBadge, DeadlineBadge } from './Badges.jsx';

export function TaskModal({ isOpen, initialTask, onClose, onSave }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Academics');
  const [priority, setPriority] = useState('Medium');
  const [deadline, setDeadline] = useState('');
  const [status, setStatus] = useState('Pending');
  const [sourceSubject, setSourceSubject] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (initialTask) {
      setTitle(initialTask.title || '');
      setDescription(initialTask.description || '');
      setCategory(initialTask.category || 'Others');
      setPriority(initialTask.priority || 'Medium');
      setDeadline(initialTask.deadline || '');
      setStatus(initialTask.status || 'Pending');
      setSourceSubject(initialTask.sourceSubject || '');
    } else {
      setTitle('');
      setDescription('');
      setCategory('Academics');
      setPriority('Medium');
      setDeadline('');
      setStatus('Pending');
      setSourceSubject('');
    }
    setError('');
  }, [isOpen, initialTask]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Please enter a task title.');
      return;
    }

    const trimmedDesc = description.trim();
    const descChanged =
      !initialTask || trimmedDesc !== (initialTask.description || '').trim();
    const nextKeyPoints = descChanged
      ? trimmedDesc
          .split(/\n+/)
          .map((line) => line.trim())
          .filter(Boolean)
          .map((line) => ({ label: 'Details', text: line }))
      : initialTask.keyPoints || [];

    onSave({
      title: trimmed,
      description: trimmedDesc,
      keyPoints: nextKeyPoints,
      category,
      priority,
      deadline: deadline || null,
      status,
      sourceSubject: sourceSubject.trim(),
    });
    onClose();
  };

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card">
        <div className="modal-header">
          <h2 id="task-modal-title" className="modal-title">
            {initialTask ? 'Edit Task' : 'New Task'}
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} strokeWidth={1.75} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {error && (
            <div className="alert-banner alert-danger" role="alert">
              <AlertTriangle size={16} />
              <span>{error}</span>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="field-group">
              <label className="field-label" htmlFor="modal-task-title">
                Task Title *
              </label>
              <input
                id="modal-task-title"
                type="text"
                className="input"
                placeholder="e.g., Submit DBMS Assignment"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (error) setError('');
                }}
                autoFocus
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="modal-task-desc">
                Notes / Instructions
              </label>
              <textarea
                id="modal-task-desc"
                className="textarea"
                rows={3}
                placeholder="Optional details or submission instructions..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="composer-meta-grid" style={{ marginBottom: 0 }}>
              <div className="field-group">
                <label className="field-label" htmlFor="modal-task-category">
                  Category
                </label>
                <select
                  id="modal-task-category"
                  className="select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="modal-task-priority">
                  Priority
                </label>
                <select
                  id="modal-task-priority"
                  className="select"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="composer-meta-grid" style={{ marginBottom: 0 }}>
              <div className="field-group">
                <label className="field-label" htmlFor="modal-task-deadline">
                  Deadline
                </label>
                <input
                  id="modal-task-deadline"
                  type="date"
                  className="input"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="modal-task-status">
                  Status
                </label>
                <select
                  id="modal-task-status"
                  className="select"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="Pending">Pending</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="modal-task-source">
                Source Email Subject (Optional)
              </label>
              <input
                id="modal-task-source"
                type="text"
                className="input"
                placeholder="e.g., Weekly Academic Updates"
                value={sourceSubject}
                onChange={(e) => setSourceSubject(e.target.value)}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {initialTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ConfirmModal({
  isOpen,
  title,
  message,
  confirmLabel = 'Delete',
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null;

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="modal-card" style={{ maxWidth: 420 }}>
        <div className="modal-header" style={{ marginBottom: 10 }}>
          <h2 id="confirm-modal-title" className="modal-title">
            {title}
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onCancel}
            aria-label="Close confirmation dialog"
          >
            <X size={18} strokeWidth={1.75} />
          </button>
        </div>
        <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
          {message}
        </p>
        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

function formatDetailTimestamp(iso) {
  if (!iso) return '—';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '—';
  return dt.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function TaskDetailModal({
  task,
  dateFormat,
  onClose,
  onToggle,
  onEdit,
  onDelete,
}) {
  useEffect(() => {
    if (!task) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [task, onClose]);

  if (!task) return null;

  const isCompleted = task.status === 'Completed';
  const alert = getDeadlineAlert(task);
  const keyPoints =
    Array.isArray(task.keyPoints) && task.keyPoints.length > 0
      ? task.keyPoints
      : task.description
      ? task.description
          .split(/\n+/)
          .map((line) => line.trim())
          .filter(Boolean)
          .map((line) => ({ label: 'Details', text: line }))
      : [];

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card" style={{ maxWidth: 580 }}>
        <div className="modal-header" style={{ alignItems: 'flex-start', marginBottom: 14 }}>
          <div style={{ minWidth: 0, flex: 1, paddingRight: 12 }}>
            <div className="preview-card-eyebrow" style={{ marginBottom: 6 }}>
              Task Details
            </div>
            <h2
              id="detail-modal-title"
              className="modal-title"
              style={{
                fontSize: 21,
                lineHeight: 1.25,
                textDecoration: isCompleted ? 'line-through' : 'none',
                color: isCompleted ? 'var(--text-tertiary)' : 'var(--text-primary)',
              }}
            >
              {task.title}
            </h2>
            <div className="task-row-meta" style={{ marginTop: 10 }}>
              <span
                className={`badge ${isCompleted ? 'badge-success' : 'badge-accent'}`}
              >
                {task.status}
              </span>
              {alert.code !== 'none' && alert.code !== 'completed' && (
                <DeadlineBadge alert={alert} />
              )}
              <CategoryBadge category={task.category} />
              <span className="meta-dot" aria-hidden="true" />
              <PriorityBadge priority={task.priority} />
            </div>
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close task details"
          >
            <X size={18} strokeWidth={1.75} />
          </button>
        </div>

        {/* Key Points Section */}
        {keyPoints.length > 0 && (
          <div className="detail-section">
            <div className="detail-section-title">Key Points</div>
            <ul className="task-keypoints-list" style={{ marginTop: 8 }}>
              {keyPoints.map((pt, idx) => (
                <li key={idx} className="task-keypoint-item" style={{ fontSize: 13.5 }}>
                  <span className="keypoint-label">{pt.label}:</span>{' '}
                  <span>{pt.text}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Full Notes (if different from single key point) */}
        {task.description && (
          <div className="detail-section">
            <div className="detail-section-title">Full Context &amp; Notes</div>
            <p className="detail-notes-text">{task.description}</p>
          </div>
        )}

        {/* Structured Metadata Grid */}
        <div className="detail-meta-grid">
          <div className="detail-meta-cell">
            <span className="detail-meta-label">
              <Calendar size={12.5} />
              Deadline
            </span>
            <strong className="tabular-nums">
              {formatDeadline(task.deadline, dateFormat)}
            </strong>
          </div>

          <div className="detail-meta-cell">
            <span className="detail-meta-label">Category</span>
            <strong>{task.category}</strong>
          </div>

          <div className="detail-meta-cell">
            <span className="detail-meta-label">Priority</span>
            <strong>{task.priority}</strong>
          </div>

          <div className="detail-meta-cell">
            <span className="detail-meta-label">
              <Clock size={12.5} />
              Last Updated
            </span>
            <strong className="tabular-nums">
              {formatDetailTimestamp(task.updatedAt)}
            </strong>
          </div>

          {task.sourceSubject && (
            <div className="detail-meta-cell" style={{ gridColumn: '1 / -1' }}>
              <span className="detail-meta-label">
                <Mail size={12.5} />
                Source Email
              </span>
              <strong>{task.sourceSubject}</strong>
            </div>
          )}

          <div className="detail-meta-cell">
            <span className="detail-meta-label">Created</span>
            <strong className="tabular-nums">
              {formatDetailTimestamp(task.createdAt)}
            </strong>
          </div>

          {isCompleted && task.completedAt && (
            <div className="detail-meta-cell">
              <span className="detail-meta-label">Completed On</span>
              <strong className="tabular-nums">
                {formatDetailTimestamp(task.completedAt)}
              </strong>
            </div>
          )}
        </div>

        <div className="modal-footer" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                onClose();
                onEdit(task);
              }}
            >
              <Pencil size={13.5} />
              <span>Edit</span>
            </button>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => {
                onClose();
                onDelete(task);
              }}
            >
              <Trash2 size={13.5} />
              <span>Delete</span>
            </button>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onToggle(task.id)}
            >
              {isCompleted ? (
                <>
                  <RotateCcw size={13.5} />
                  <span>Reopen Task</span>
                </>
              ) : (
                <>
                  <CheckCircle2 size={13.5} />
                  <span>Mark Completed</span>
                </>
              )}
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
