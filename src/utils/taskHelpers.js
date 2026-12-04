import { parseLocalDateString, toLocalDateString } from './dateExtractor.js';

const PRIORITY_RANK = { High: 0, Medium: 1, Low: 2 };

const SHORT_MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export function formatDeadline(dateStr, format = 'DD MMM YYYY') {
  if (!dateStr) return 'No deadline';
  const dt = parseLocalDateString(dateStr);
  if (!dt) return dateStr;

  const day = dt.getDate();
  const dd = String(day).padStart(2, '0');
  const monthIdx = dt.getMonth();
  const mm = String(monthIdx + 1).padStart(2, '0');
  const mmm = SHORT_MONTHS[monthIdx];
  const yyyy = dt.getFullYear();

  switch (format) {
    case 'MMM D, YYYY':
      return `${mmm} ${day}, ${yyyy}`;
    case 'DD/MM/YYYY':
      return `${dd}/${mm}/${yyyy}`;
    case 'MM/DD/YYYY':
      return `${mm}/${dd}/${yyyy}`;
    case 'YYYY-MM-DD':
      return `${yyyy}-${mm}-${dd}`;
    case 'DD MMM YYYY':
    default:
      return `${day} ${mmm} ${yyyy}`;
  }
}

export function getDaysUntilDeadline(dateStr, now = new Date()) {
  if (!dateStr) return null;
  const target = parseLocalDateString(dateStr);
  if (!target) return null;

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((target.getTime() - today.getTime()) / msPerDay);
}

export function getDeadlineAlert(task, now = new Date()) {
  if (task.status === 'Completed') {
    return { code: 'completed', label: 'Completed', tone: 'success' };
  }
  if (!task.deadline) {
    return { code: 'none', label: 'No deadline', tone: 'neutral' };
  }

  const diff = getDaysUntilDeadline(task.deadline, now);
  if (diff === null) {
    return { code: 'none', label: 'No deadline', tone: 'neutral' };
  }

  if (diff < 0) {
    const overdueDays = Math.abs(diff);
    return {
      code: 'overdue',
      label: overdueDays === 1 ? 'Overdue by 1 day' : `Overdue by ${overdueDays} days`,
      tone: 'danger',
    };
  }
  if (diff === 0) {
    return { code: 'due_today', label: 'Due Today', tone: 'warning' };
  }
  if (diff === 1) {
    return { code: 'due_tomorrow', label: 'Due Tomorrow', tone: 'warning' };
  }
  if (diff <= 3) {
    return { code: 'due_3_days', label: `Due in ${diff} Days`, tone: 'accent' };
  }
  return { code: 'upcoming', label: `In ${diff} days`, tone: 'neutral' };
}

export function isTaskOverdue(task, now = new Date()) {
  if (!task || task.status === 'Completed' || !task.deadline) return false;
  const diff = getDaysUntilDeadline(task.deadline, now);
  return diff !== null && diff < 0;
}

export function isTaskDueToday(task, now = new Date()) {
  if (!task || !task.deadline) return false;
  return task.deadline === toLocalDateString(now);
}

export function isTaskCompletedToday(task, now = new Date()) {
  if (!task || task.status !== 'Completed' || !task.completedAt) return false;
  const dt = new Date(task.completedAt);
  if (Number.isNaN(dt.getTime())) return false;
  return toLocalDateString(dt) === toLocalDateString(now);
}

export function sortTasks(tasks, sortBy = 'deadline') {
  const copy = [...tasks];
  switch (sortBy) {
    case 'newest':
      return copy.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    case 'priority':
      return copy.sort((a, b) => {
        const diff =
          (PRIORITY_RANK[a.priority] ?? 1) - (PRIORITY_RANK[b.priority] ?? 1);
        if (diff !== 0) return diff;
        return (a.deadline || '9999-12-31').localeCompare(
          b.deadline || '9999-12-31'
        );
      });
    case 'deadline':
    default:
      return copy.sort((a, b) => {
        if (!a.deadline && !b.deadline) {
          return new Date(b.createdAt) - new Date(a.createdAt);
        }
        if (!a.deadline) return 1;
        if (!b.deadline) return -1;
        const dateCmp = a.deadline.localeCompare(b.deadline);
        if (dateCmp !== 0) return dateCmp;
        return (PRIORITY_RANK[a.priority] ?? 1) - (PRIORITY_RANK[b.priority] ?? 1);
      });
  }
}

export function textToKeyPoints(text) {
  if (!text || typeof text !== 'string') return [];
  return text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => ({ label: 'Details', text: line }));
}

export function getDisplayKeyPoints(task, { excludeEmailLabel = false } = {}) {
  if (!task) return [];
  if (Array.isArray(task.keyPoints) && task.keyPoints.length > 0) {
    return excludeEmailLabel
      ? task.keyPoints.filter((kp) => kp.label !== 'Email')
      : task.keyPoints;
  }
  return textToKeyPoints(task.description);
}

export function formatRelativeTimestamp(isoString) {
  if (!isoString) return '';
  const dt = new Date(isoString);
  if (Number.isNaN(dt.getTime())) return '';
  const diffSec = Math.floor((Date.now() - dt.getTime()) / 1000);
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDeadline(toLocalDateString(dt), 'DD MMM YYYY');
}
