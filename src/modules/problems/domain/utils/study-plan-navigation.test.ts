import assert from 'node:assert/strict';
import test from 'node:test';
import type { StudyPlanDay } from '../entities/problem.entity.ts';
import { getStudyPlanNeighbors, getStudyPlanReadingPosition } from './study-plan-navigation.ts';

const makeDay = (day: number, ids: number[], solved: number[] = []): StudyPlanDay => ({
  day,
  title: '',
  description: '',
  problems: ids.map((id) => ({
    id,
    title: '',
    difficulty: 1,
    tags: [],
    userInfo: { hasSolved: solved.includes(id), hasAttempted: true },
  })),
});

test('study plan navigation keeps the source day and follows positions across days', () => {
  const days = [makeDay(1, [42, 10]), makeDay(2, []), makeDay(3, [7])];
  assert.deepEqual(getStudyPlanNeighbors(days, 42), { day: 1, previous: undefined, next: 10 });
  assert.deepEqual(getStudyPlanNeighbors(days, 10), { day: 1, previous: 42, next: 7 });
  assert.deepEqual(getStudyPlanNeighbors(days, 7), { day: 3, previous: 10, next: undefined });
  for (const group of [days, []]) {
    assert.deepEqual(getStudyPlanNeighbors(group, 11), {
      day: undefined,
      previous: undefined,
      next: undefined,
    });
  }
});

test('browsing a day does not change the next unfinished problem in curriculum order', () => {
  const days = [
    makeDay(1, []),
    makeDay(2, [8, 4], [8, 4]),
    makeDay(3, [2, 9], [2]),
    makeDay(4, [1]),
  ];
  for (const value of [null, 'bogus', '0', '99']) {
    const view = getStudyPlanReadingPosition(days, value);
    assert.equal(view.selectedDay, days[2]);
    assert.equal(view.nextProblem?.id, 9);
  }
  const other = getStudyPlanReadingPosition(days, '4');
  assert.equal(other.selectedDay, days[3]);
  assert.equal(other.nextProblem?.id, 9);
  assert.equal(getStudyPlanReadingPosition(days, '1').selectedDay, days[0]);
});

test('empty and completed plans can be read without a continue target', () => {
  const empty = makeDay(1, []);
  const done = makeDay(2, [7], [7]);
  assert.deepEqual(getStudyPlanReadingPosition([], null), {
    selectedDay: undefined,
    nextProblem: undefined,
  });
  assert.deepEqual(getStudyPlanReadingPosition([empty], null), {
    selectedDay: empty,
    nextProblem: undefined,
  });
  assert.deepEqual(getStudyPlanReadingPosition([empty, done], null), {
    selectedDay: done,
    nextProblem: undefined,
  });
});
