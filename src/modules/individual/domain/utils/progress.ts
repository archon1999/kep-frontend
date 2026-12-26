import type { Entry, Task } from '../entities';
import type { TaskStatus } from '../enums';

export function taskStatus(task: Pick<Task, 'completed' | 'target'>): TaskStatus {
  if (task.completed === null) return 'unknown';
  return task.completed >= task.target ? 'done' : 'open';
}

export function summarize(entries: Entry[]) {
  const lessons = entries.filter((e) => e.kind === 'lesson');
  const latestLesson = lessons[lessons.length - 1];
  const timed = lessons.filter((e) => e.minutes !== null);
  const minutes = timed.reduce((total, e) => total + (e.minutes ?? 0), 0);
  const tasks = entries.flatMap((e) => e.tasks);
  const active = tasks.filter((t) => taskStatus(t) === 'open');
  const done = tasks.filter((t) => taskStatus(t) === 'done').length;
  const unknown = tasks.length - active.length - done;
  // Like a daily set, keep finished items from the newest assignment visible.
  // Older work stays here only while still outstanding. Reminders never duplicate a row.
  const latest = [...entries].reverse().find((entry) => entry.tasks.length)?.tasks ?? [];
  const current = [
    ...[...active].sort((a, b) =>
      (b.remindedOn || b.assignedOn).localeCompare(a.remindedOn || a.assignedOn),
    ),
    ...tasks.filter((task) => taskStatus(task) === 'unknown'),
    ...latest.filter((task) => taskStatus(task) === 'done'),
  ];
  const results = entries.filter((e) => e.result);
  return { lessons, latestLesson, timed, minutes, tasks, active, done, unknown, current, results };
}
