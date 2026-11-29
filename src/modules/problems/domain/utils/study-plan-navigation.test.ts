import assert from 'node:assert/strict';
import test from 'node:test';
import { getStudyPlanNeighbors } from './study-plan-navigation.ts';

test('study plan navigation follows positions across days and stops at the ends', () => {
  const days = [[42, 10], [], [7]].map((ids, index) => ({
    day: index + 1,
    title: '',
    description: '',
    problems: ids.map((id) => ({ id, title: '', difficulty: 1, tags: [] })),
  }));
  assert.deepEqual(getStudyPlanNeighbors(days, 42), { previous: undefined, next: 10 });
  assert.deepEqual(getStudyPlanNeighbors(days, 10), { previous: 42, next: 7 });
  assert.deepEqual(getStudyPlanNeighbors(days, 7), { previous: 10, next: undefined });
  assert.deepEqual(getStudyPlanNeighbors(days, 11), { previous: undefined, next: undefined });
  assert.deepEqual(getStudyPlanNeighbors([], 42), { previous: undefined, next: undefined });
});
