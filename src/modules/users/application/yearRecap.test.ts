import assert from 'node:assert/strict';
import test from 'node:test';
import type { YearRecap } from '../domain/entities/yearRecap.ts';
import { elapsedTime, recapQuestion, shareFigures, showRecapBanner } from './yearRecap.ts';

test('the home invitation follows the Tashkent holiday, not the visitor timezone', () => {
  assert.equal(showRecapBanner(Date.parse('2026-12-29T18:59:59Z')), false);
  assert.equal(showRecapBanner(Date.parse('2026-12-29T19:00:00Z')), true);
  assert.equal(showRecapBanner(Date.parse('2027-01-07T18:59:59Z')), true);
  assert.equal(showRecapBanner(Date.parse('2027-01-07T19:00:00Z')), false);
});
test('banner never assumes an AC or a number of tries', () => {
  const base = {
    username: 'Ada',
    final: false,
    solved: 0,
    attempts: 0,
    firstTry: 0,
    contests: 0,
    tries: null,
  };
  assert.equal(recapQuestion(base), 'welcome');
  assert.equal(recapQuestion({ ...base, attempts: 3 }), 'attemptQuestion');
  assert.equal(recapQuestion({ ...base, contests: 1 }), 'contestQuestion');
  assert.equal(recapQuestion({ ...base, solved: 1 }), 'oneSolve');
  assert.equal(recapQuestion({ ...base, solved: 2 }), 'yearQuestion');
  assert.equal(recapQuestion({ ...base, solved: 2, firstTry: 1 }), 'firstTryQuestion');
  assert.equal(recapQuestion({ ...base, solved: 1, tries: 7 }), 'persistence');
});
test('a share card contains only the four approved public totals', () => {
  const data = {
    solved: 13,
    activeDays: 9,
    streak: 3,
    contests: 1,
    username: 'secret',
    story: { title: 'private' },
    attempts: 42,
  } as YearRecap;
  assert.deepEqual(shareFigures(data), { solved: 13, activeDays: 9, streak: 3, contests: 1 });
  assert.match(elapsedTime(42 * 60, 'en-US'), /^42 min/);
  assert.match(elapsedTime(86400 + 3661, 'en-US'), /^1 day 1 hr/);
});
