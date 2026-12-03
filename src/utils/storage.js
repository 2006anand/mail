import { CATEGORIES } from './categoryDetector.js';
import { PRIORITIES } from './priorityDetector.js';
import { parseLocalDateString } from './dateExtractor.js';

export const TASKS_STORAGE_KEY = 'mailtask_tasks_v1';
export const SETTINGS_STORAGE_KEY = 'mailtask_settings_v1';

export const DEFAULT_SETTINGS = {
  studentName: 'Student',
  dateFormat: 'DD MMM YYYY',
  surfaceTheme: 'pure', // 'pure' | 'warm'
  gmailAddress: '',
  googleClientId: '',
  gmailAutoSync: true,
};

function generateTaskId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Validate and normalize a single task object. Returns null if invalid.
 * @param {unknown} raw
 * @returns {object | null}
 */
export function validateTask(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;

  const title = typeof raw.title === 'string' ? raw.title.trim() : '';
  if (!title) return null;

  const description =
    typeof raw.description === 'string' ? raw.description.trim() : '';

  const category = CATEGORIES.includes(raw.category) ? raw.category : 'Others';
  const priority = PRIORITIES.includes(raw.priority) ? raw.priority : 'Medium';
  const status = raw.status === 'Completed' ? 'Completed' : 'Pending';

  let deadline = null;
  if (typeof raw.deadline === 'string' && raw.deadline.trim()) {
    const parsed = parseLocalDateString(raw.deadline.trim());
    if (parsed) {
      deadline = raw.deadline.trim();
    }
  }

  const nowIso = new Date().toISOString();
  const createdAt =
    typeof raw.createdAt === 'string' && !Number.isNaN(Date.parse(raw.createdAt))
      ? raw.createdAt
      : nowIso;
  const updatedAt =
    typeof raw.updatedAt === 'string' && !Number.isNaN(Date.parse(raw.updatedAt))
      ? raw.updatedAt
      : createdAt;

  let completedAt = null;
  if (status === 'Completed') {
    completedAt =
      typeof raw.completedAt === 'string' && !Number.isNaN(Date.parse(raw.completedAt))
        ? raw.completedAt
        : updatedAt;
  }

  const sourceSubject =
    typeof raw.sourceSubject === 'string' ? raw.sourceSubject.trim() : '';

  const id =
    typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : generateTaskId();

  return {
    id,
    title,
    description,
    category,
    priority,
    deadline,
    status,
    createdAt,
    updatedAt,
    completedAt,
    sourceSubject,
  };
}

/**
 * Create a clean normalized task ready for persistence.
 */
export function createTaskRecord(fields) {
  const nowIso = new Date().toISOString();
  return validateTask({
    id: generateTaskId(),
    status: 'Pending',
    createdAt: nowIso,
    updatedAt: nowIso,
    completedAt: null,
    ...fields,
  });
}

function getSafeStorage(storageOverride) {
  if (storageOverride) return storageOverride;
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return null;
}

/**
 * Safely load tasks from Local Storage. Handles empty or corrupted JSON gracefully.
 */
export function loadTasks(storageOverride) {
  const storage = getSafeStorage(storageOverride);
  if (!storage) return [];

  try {
    const raw = storage.getItem(TASKS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(validateTask).filter(Boolean);
  } catch {
    return [];
  }
}

/**
 * Validate and persist tasks to Local Storage.
 */
export function saveTasks(tasks, storageOverride) {
  const storage = getSafeStorage(storageOverride);
  if (!storage || !Array.isArray(tasks)) return false;

  try {
    const valid = tasks.map(validateTask).filter(Boolean);
    storage.setItem(TASKS_STORAGE_KEY, JSON.stringify(valid));
    return true;
  } catch {
    return false;
  }
}

export function loadSettings(storageOverride) {
  const storage = getSafeStorage(storageOverride);
  if (!storage) return { ...DEFAULT_SETTINGS };

  try {
    const raw = storage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ...DEFAULT_SETTINGS };
    }
    return {
      studentName:
        typeof parsed.studentName === 'string' && parsed.studentName.trim()
          ? parsed.studentName.trim().slice(0, 40)
          : DEFAULT_SETTINGS.studentName,
      dateFormat: ['DD MMM YYYY', 'MMM D, YYYY', 'DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'].includes(
        parsed.dateFormat
      )
        ? parsed.dateFormat
        : DEFAULT_SETTINGS.dateFormat,
      surfaceTheme: ['pure', 'warm'].includes(parsed.surfaceTheme)
        ? parsed.surfaceTheme
        : DEFAULT_SETTINGS.surfaceTheme,
      gmailAddress:
        typeof parsed.gmailAddress === 'string'
          ? parsed.gmailAddress.trim().slice(0, 120)
          : '',
      googleClientId:
        typeof parsed.googleClientId === 'string'
          ? parsed.googleClientId.trim().slice(0, 160)
          : '',
      gmailAutoSync:
        typeof parsed.gmailAutoSync === 'boolean' ? parsed.gmailAutoSync : true,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings, storageOverride) {
  const storage = getSafeStorage(storageOverride);
  if (!storage) return false;
  try {
    const merged = { ...DEFAULT_SETTINGS, ...settings };
    storage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(merged));
    return true;
  } catch {
    return false;
  }
}

export function clearAllStorage(storageOverride) {
  const storage = getSafeStorage(storageOverride);
  if (!storage) return false;
  try {
    storage.removeItem(TASKS_STORAGE_KEY);
    storage.removeItem(SETTINGS_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

/**
 * Build a JSON payload for exporting tasks.
 */
export function serializeTasksExport(tasks) {
  return JSON.stringify(
    {
      app: 'MailTask',
      version: 1,
      exportedAt: new Date().toISOString(),
      tasks: Array.isArray(tasks) ? tasks.map(validateTask).filter(Boolean) : [],
    },
    null,
    2
  );
}

/**
 * Validate and parse imported JSON text (accepts either { tasks: [...] } or raw [...]).
 * @param {string} jsonText
 * @returns {{ ok: boolean, tasks: object[], error?: string }}
 */
export function parseTasksImport(jsonText) {
  if (!jsonText || typeof jsonText !== 'string') {
    return { ok: false, tasks: [], error: 'The selected file is empty.' };
  }

  let parsed;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return {
      ok: false,
      tasks: [],
      error: 'Invalid JSON format. Please select a valid MailTask backup file.',
    };
  }

  const candidateList = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object' && Array.isArray(parsed.tasks)
    ? parsed.tasks
    : null;

  if (!candidateList) {
    return {
      ok: false,
      tasks: [],
      error: 'JSON does not contain a valid tasks array.',
    };
  }

  const validTasks = candidateList.map(validateTask).filter(Boolean);
  if (candidateList.length > 0 && validTasks.length === 0) {
    return {
      ok: false,
      tasks: [],
      error: 'No valid tasks were found in the imported file.',
    };
  }

  return { ok: true, tasks: validTasks };
}
