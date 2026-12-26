import assert from 'node:assert/strict';
import test from 'node:test';
import type { Assessment, Entry, Task } from '../entities';
import { hasPerfectScore, perfectTestIds, withGoalProgress } from './goals.ts';
import { summarize } from './progress.ts';

function assessment(id: number, scores: number[]): Assessment {
  return {
    id,
    total: 12,
    title: '',
    description: '',
    minutes: 25,
    active: null,
    retest: false,
    available: null,
    attempts: scores.map((solved, i) => ({
      id: i,
      solved,
      seconds: 5,
      finished: '2026-12-26',
      missed: [],
    })),
  };
}
const projects: Task = {
  kind: 'manual',
  goal: { kind: 'projects' },
  title: 'Projects',
  description: '',
  assignedOn: '2026-12-26',
  target: 4,
  completed: 1,
  remindedOn: null,
  link: null,
  problems: [],
};
const tests: Task = {
  ...projects,
  title: 'Tests',
  goal: { kind: 'perfect', ids: [1, 2] },
  target: 2,
  completed: 0,
};
const manual: Task = { ...projects, goal: undefined };
const assignment: Entry = {
  tasks: [projects, tests, manual],
  kind: 'assignment',
  number: null,
  minutes: null,
  date: '2026-12-26',
  time: '',
  place: '',
  title: '',
  summary: '',
  notes: [],
  terms: [],
  links: [],
  imageUrl: '',
  code: '',
  solved: 0,
  result: null,
  solutions: [],
  reminders: [tests],
};
const entries = [assignment];

test('only positive, distinct test IDs identify a full-score assignment', () => {
  assert.deepEqual(perfectTestIds('12,3,12'), [12, 3]);
  for (const s of [null, '', '0,1', '1,', '2.5', '-1', '1,2x', '9007199254740992']) {
    assert.deepEqual(perfectTestIds(s), []);
  }
});

test('one full attempt counts once for each assigned test, independently of later scores', () => {
  assert.equal(hasPerfectScore(assessment(1, [])), false);
  const first = assessment(1, [12, 12, 6]);
  const next = withGoalProgress(entries, 2, [first, assessment(2, [9]), assessment(3, [12])]);
  assert.deepEqual(
    next[0].tasks.map((t) => t.completed),
    [2, 1, 1],
  );
  assert.equal(next[0].reminders[0], next[0].tasks[1]);
  const done = withGoalProgress(entries, 8, [first, assessment(2, [11, 12])]);
  assert.deepEqual(
    done[0].tasks.map((t) => t.completed),
    [4, 2, 1],
  );
  assert.equal(summarize(done).done, 2);
});

test('unavailable or partial private results retain the shared counts without mutating the journal', () => {
  withGoalProgress(entries, 3, [assessment(1, [12]), assessment(2, [12])]);
  assert.equal(withGoalProgress(entries), entries);
  assert.equal(withGoalProgress(entries, undefined, [assessment(1, [12])]), entries);
  assert.deepEqual(
    entries[0].tasks.map((t) => t.completed),
    [1, 0, 1],
  );
});
