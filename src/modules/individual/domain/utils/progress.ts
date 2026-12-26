import type { Entry, Task } from '../entities';
import type { TaskStatus } from '../enums';

export function taskStatus(task: Pick<Task, 'completed' | 'target'>): TaskStatus {
  if (task.completed === null) return 'unknown';
  return task.completed >= task.target ? 'done' : 'open';
}

export function summarize(entries: Entry[]) {
  const lessons = entries.filter((e) => e.kind === 'lesson');
  const timed = lessons.filter((e) => e.minutes !== null);
  const minutes = timed.reduce((total, e) => total + (e.minutes ?? 0), 0);
  const tasks = entries.flatMap((e) => e.tasks);
  const active = tasks.filter((t) => taskStatus(t) === 'open');
  const done = tasks.filter((t) => taskStatus(t) === 'done').length;
  const unknown = tasks.length - active.length - done;
  const results = entries.filter((e) => e.result);
  return { lessons, timed, minutes, tasks, active, done, unknown, results };
}
