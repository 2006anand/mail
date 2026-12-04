import { describe, it, expect } from 'vitest';
import {
  TASKS_STORAGE_KEY,
  createTaskRecord,
  loadTasks,
  saveTasks,
  serializeTasksExport,
  parseTasksImport,
  clearAllStorage,
} from './storage.js';
import { getDeadlineAlert, isTaskOverdue, formatDeadline } from './taskHelpers.js';
import { createStarterTasks } from './starterTasks.js';

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    clear: () => store.clear(),
  };
}

describe('MailTask Storage & Deadline Helpers', () => {
  it('Scenario 9: saves and restores tasks safely and handles corrupted storage', () => {
    const storage = createMemoryStorage();
    const t1 = createTaskRecord({
      title: 'Submit DBMS Assignment',
      category: 'Academics',
      priority: 'High',
      deadline: '2026-12-05',
      status: 'Pending',
      keyPoints: [
        { label: 'Requirement', text: 'Submit DBMS assignment by 5 December 2026.' },
        { label: 'Important', text: 'Late submissions will not be accepted.' },
      ],
    });
    const t2 = createTaskRecord({
      title: 'Completed Task',
      category: 'Events',
      priority: 'Low',
      deadline: '2026-12-02',
      status: 'Completed',
    });

    expect(saveTasks([t1, t2], storage)).toBe(true);
    const loaded = loadTasks(storage);
    expect(loaded.length).toBe(2);
    expect(loaded[0].title).toBe('Submit DBMS Assignment');
    expect(loaded[0].keyPoints.length).toBe(2);
    expect(loaded[1].status).toBe('Completed');

    // Corrupted JSON never crashes
    storage.setItem(TASKS_STORAGE_KEY, '{corrupted-json');
    expect(loadTasks(storage)).toEqual([]);

    // Non-array JSON never crashes
    storage.setItem(TASKS_STORAGE_KEY, '{"foo": 123}');
    expect(loadTasks(storage)).toEqual([]);

    clearAllStorage(storage);
    expect(loadTasks(storage)).toEqual([]);
  });

  it('Scenario 10: exports and imports tasks with strict JSON validation', () => {
    const t1 = createTaskRecord({
      title: 'Register for Hackathon',
      category: 'Events',
      priority: 'Medium',
      deadline: '2026-12-08',
    });

    const json = serializeTasksExport([t1]);
    const parsed = parseTasksImport(json);
    expect(parsed.ok).toBe(true);
    expect(parsed.tasks.length).toBe(1);
    expect(parsed.tasks[0].title).toBe('Register for Hackathon');

    const badJson = parseTasksImport('not valid json');
    expect(badJson.ok).toBe(false);
    expect(badJson.error).toBeTruthy();

    const wrongShape = parseTasksImport('{"hello":"world"}');
    expect(wrongShape.ok).toBe(false);
  });

  it('Scenario 11: detects overdue, due today, due tomorrow, due in 3 days, and upcoming alerts', () => {
    const now = new Date(2026, 11, 1, 12, 0, 0); // Dec 1, 2026

    const overdueTask = { status: 'Pending', deadline: '2026-11-29' };
    expect(isTaskOverdue(overdueTask, now)).toBe(true);
    expect(getDeadlineAlert(overdueTask, now).code).toBe('overdue');

    const dueToday = { status: 'Pending', deadline: '2026-12-01' };
    expect(isTaskOverdue(dueToday, now)).toBe(false);
    expect(getDeadlineAlert(dueToday, now).code).toBe('due_today');

    const dueTomorrow = { status: 'Pending', deadline: '2026-12-02' };
    expect(getDeadlineAlert(dueTomorrow, now).code).toBe('due_tomorrow');

    const dueIn3 = { status: 'Pending', deadline: '2026-12-04' };
    expect(getDeadlineAlert(dueIn3, now).code).toBe('due_3_days');

    const upcoming = { status: 'Pending', deadline: '2026-12-15' };
    expect(getDeadlineAlert(upcoming, now).code).toBe('upcoming');

    const completedOverdueDate = { status: 'Completed', deadline: '2026-11-20' };
    expect(isTaskOverdue(completedOverdueDate, now)).toBe(false);
    expect(getDeadlineAlert(completedOverdueDate, now).code).toBe('completed');

    expect(formatDeadline('2026-12-05', 'DD MMM YYYY')).toBe('5 Dec 2026');
    expect(formatDeadline('2026-12-05', 'MMM D, YYYY')).toBe('Dec 5, 2026');
  });

  it('provides 1-2 starter tasks for every category with Key Points', () => {
    const starter = createStarterTasks();
    expect(starter.length).toBe(8);
    const categories = new Set(starter.map((t) => t.category));
    expect(categories).toEqual(
      new Set(['Academics', 'Placements', 'Internships', 'Events', 'Clubs', 'Others'])
    );
    for (const task of starter) {
      expect(task.title).toBeTruthy();
      expect(Array.isArray(task.keyPoints)).toBe(true);
      expect(task.keyPoints.length).toBeGreaterThanOrEqual(1);
    }
    expect(starter.some((t) => t.status === 'Pending')).toBe(true);
    expect(starter.some((t) => t.status === 'Completed')).toBe(true);
  });
});
