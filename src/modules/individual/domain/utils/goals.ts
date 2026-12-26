import type { Assessment, Entry, Task } from '../entities';

export function perfectTestIds(value: string | null) {
  if (!value || !/^[1-9]\d*(,[1-9]\d*)*$/.test(value)) return [];
  const ids = value.split(',').map(Number);
  return ids.every(Number.isSafeInteger) ? [...new Set(ids)] : [];
}

export function hasPerfectScore(test: Assessment) {
  return test.total > 0 && test.attempts.some((a) => a.solved === test.total);
}

// The public journal stores the mentor's initial counts. Apply private results only to
// the current viewer's entries, never to the shared journal in the query cache.
export function withGoalProgress(entries: Entry[], projects?: number, tests?: Assessment[]) {
  const updates = new Map<Task, Task>();
  for (const entry of entries) {
    for (const task of entry.tasks) {
      const goal = task.goal;
      if (!goal) continue;
      let completed;
      if (goal.kind === 'projects' && projects !== undefined) {
        completed = Math.min(projects, task.target);
      } else if (goal.kind === 'perfect' && tests) {
        const matches = tests.filter((test) => goal.ids.includes(test.id));
        if (matches.length === task.target) completed = matches.filter(hasPerfectScore).length;
      }
      if (completed !== undefined && completed !== task.completed) {
        updates.set(task, { ...task, completed });
      }
    }
  }
  if (!updates.size) return entries;
  const resolve = (task: Task) => updates.get(task) ?? task;
  return entries.map((entry) => ({
    ...entry,
    tasks: entry.tasks.map(resolve),
    reminders: entry.reminders.map(resolve),
  }));
}
