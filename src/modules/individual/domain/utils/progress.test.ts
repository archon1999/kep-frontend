import assert from 'node:assert/strict';
import test from 'node:test';
import type { Entry, Task } from '../entities';
import { summarize, taskStatus } from './progress.ts';

test('unknown completion is separate from a confirmed zero or partial completion', () => {
  assert.equal(taskStatus({ completed: null, target: 1 }), 'unknown');
  assert.equal(taskStatus({ completed: 0, target: 10 }), 'open');
  assert.equal(taskStatus({ completed: 4, target: 10 }), 'open');
  assert.equal(taskStatus({ completed: 10, target: 10 }), 'done');
});

test('only timed lessons contribute minutes and reminders are counted once', () => {
  const reminder: Task = {
    title: 'Review',
    kind: 'manual',
    description: '',
    assignedOn: '2026-11-01',
    remindedOn: '2026-11-04',
    completed: 0,
    target: 10,
    link: null,
    problems: [],
  };
  const lesson: Entry = {
    kind: 'lesson',
    number: 1,
    minutes: null,
    date: '2026-11-01',
    time: '',
    place: '',
    title: 'Start',
    summary: '',
    notes: [],
    terms: [],
    links: [],
    imageUrl: '',
    code: '',
    solved: 0,
    result: null,
    tasks: [],
    reminders: [],
    solutions: [],
  };
  const entries: Entry[] = [
    lesson,
    { ...lesson, minutes: 120, tasks: [reminder, { ...reminder, completed: null, target: 1 }] },
    { ...lesson, kind: 'assignment', tasks: [{ ...reminder, completed: 3, target: 3 }] },
    {
      ...lesson,
      kind: 'competition',
      minutes: 180,
      result: { id: 1, solved: 3, rank: null, youngest: false },
    },
    { ...lesson, minutes: 90, reminders: [reminder] },
  ];
  const result = summarize(entries);
  assert.equal(result.lessons.length, 3);
  assert.equal(result.latestLesson, entries[4]);
  assert.equal(summarize(entries.slice(0, 4)).latestLesson, entries[1]);
  assert.equal(summarize([entries[2], entries[3]]).latestLesson, undefined);
  assert.equal(result.timed.length, 2);
  assert.equal(result.minutes, 210);
  assert.equal(result.tasks.length, 3);
  assert.equal(result.unknown, 1);
  assert.equal(result.done, 1);
  assert.deepEqual(result.active, [reminder]);
  assert.deepEqual(result.current.map(taskStatus), ['open', 'unknown', 'done']);
  const extra = { ...reminder, title: 'Write', remindedOn: null, completed: 5 };
  const next = summarize([...entries, { ...lesson, tasks: [extra] }]);
  assert.deepEqual(next.current, [reminder, extra, entries[1].tasks[1]]);
  assert.deepEqual(summarize([]).current, []);
  assert.equal(result.results.length, 1);
});
