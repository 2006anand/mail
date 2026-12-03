import React from 'react';

export function PriorityBadge({ priority }) {
  const level = (priority || 'Medium').toLowerCase();
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        fontSize: 12,
        fontWeight: 500,
        color: level === 'high' ? 'var(--danger)' : 'var(--text-secondary)',
      }}
      title={`Priority: ${priority}`}
    >
      <span className={`priority-dot ${level}`} aria-hidden="true" />
      {priority}
    </span>
  );
}

export function CategoryBadge({ category }) {
  return (
    <span
      style={{
        fontSize: 12,
        fontWeight: 500,
        color: 'var(--text-secondary)',
      }}
    >
      {category || 'Others'}
    </span>
  );
}

export function DeadlineBadge({ alert }) {
  if (!alert || alert.code === 'none') return null;

  const toneClass =
    alert.tone === 'danger'
      ? 'badge-danger'
      : alert.tone === 'warning'
      ? 'badge-warning'
      : alert.tone === 'accent'
      ? 'badge-accent'
      : alert.tone === 'success'
      ? 'badge-success'
      : 'badge-neutral';

  return <span className={`badge ${toneClass}`}>{alert.label}</span>;
}
