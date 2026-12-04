import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  loadTasks,
  saveTasks,
  loadSettings,
  saveSettings,
  clearAllStorage,
  createTaskRecord,
} from '../utils/storage.js';
import { createStarterTasks } from '../utils/starterTasks.js';
import {
  isTaskOverdue,
  isTaskDueToday,
  isTaskCompletedToday,
  getDaysUntilDeadline,
  sortTasks,
} from '../utils/taskHelpers.js';

export function useTasks() {
  const [tasks, setTasks] = useState(() => {
    const existing = loadTasks();
    return existing.length > 0 ? existing : createStarterTasks();
  });
  const [settings, setSettings] = useState(() => loadSettings());

  // Sync tasks cleanly to Local Storage on change
  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const addTask = useCallback((fields) => {
    const record = createTaskRecord(fields);
    if (!record) return null;
    setTasks((prev) => [record, ...prev]);
    return record;
  }, []);

  const addMultipleTasks = useCallback((taskList) => {
    const records = taskList
      .map((item) => createTaskRecord(item))
      .filter(Boolean);
    if (records.length === 0) return [];
    setTasks((prev) => [...records, ...prev]);
    return records;
  }, []);

  const updateTask = useCallback((id, updates) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;
        const nextStatus = updates.status ?? task.status;
        const nowIso = new Date().toISOString();
        let completedAt = task.completedAt;
        if (nextStatus === 'Completed' && task.status !== 'Completed') {
          completedAt = nowIso;
        } else if (nextStatus === 'Pending') {
          completedAt = null;
        }
        return {
          ...task,
          ...updates,
          status: nextStatus,
          completedAt,
          updatedAt: nowIso,
        };
      })
    );
  }, []);

  const toggleTaskStatus = useCallback((id) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;
        const nextStatus = task.status === 'Completed' ? 'Pending' : 'Completed';
        const nowIso = new Date().toISOString();
        return {
          ...task,
          status: nextStatus,
          completedAt: nextStatus === 'Completed' ? nowIso : null,
          updatedAt: nowIso,
        };
      })
    );
  }, []);

  const deleteTask = useCallback((id) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }, []);

  const importTasks = useCallback((importedTasks, mode = 'merge') => {
    setTasks((prev) => {
      if (mode === 'replace') {
        return importedTasks;
      }
      const existingIds = new Set(prev.map((t) => t.id));
      const newOnes = importedTasks.filter((t) => !existingIds.has(t.id));
      return [...newOnes, ...prev];
    });
  }, []);

  const updateSettings = useCallback((partial) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  const resetAllData = useCallback(() => {
    clearAllStorage();
    setTasks([]);
    setSettings(loadSettings());
  }, []);

  const stats = useMemo(() => {
    const now = new Date();
    const total = tasks.length;
    const pending = tasks.filter((t) => t.status === 'Pending');
    const completed = tasks.filter((t) => t.status === 'Completed');
    const overdue = pending.filter((t) => isTaskOverdue(t, now));
    const dueToday = tasks.filter((t) => isTaskDueToday(t, now));
    const pendingToday = dueToday.filter((t) => t.status === 'Pending');
    const completedToday = tasks.filter((t) => isTaskCompletedToday(t, now));
    const upcoming = sortTasks(
      pending.filter((t) => {
        const diff = getDaysUntilDeadline(t.deadline, now);
        return diff !== null && diff >= 0;
      }),
      'deadline'
    );
    const dueSoon = pending.filter((t) => {
      const diff = getDaysUntilDeadline(t.deadline, now);
      return diff !== null && diff >= 0 && diff <= 3;
    });

    return {
      total,
      pendingCount: pending.length,
      completedCount: completed.length,
      overdueCount: overdue.length,
      dueTodayCount: dueToday.length,
      pendingTodayCount: pendingToday.length,
      completedTodayCount: completedToday.length,
      dueSoonCount: dueSoon.length,
      overdueTasks: sortTasks(overdue, 'deadline'),
      dueTodayTasks: sortTasks(dueToday, 'priority'),
      upcomingTasks: upcoming,
      recentTasks: [...tasks]
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
        .slice(0, 6),
    };
  }, [tasks]);

  return {
    tasks,
    settings,
    stats,
    addTask,
    addMultipleTasks,
    updateTask,
    toggleTaskStatus,
    deleteTask,
    importTasks,
    updateSettings,
    resetAllData,
  };
}
