import assert from 'node:assert/strict';
import test from 'node:test';
import {
  closedRatingPeriod,
  currentRatingRow,
  historyPeriodFromSearch,
  nextRatingOrder,
  rankPage,
  ratingMetrics,
  ratingSort,
} from './problem-rating.ts';

test('the server records the exclusive UTC end date of each completed period', () => {
  assert.deepEqual(closedRatingPeriod('2026-01-01', 'today'), {
    start: new Date('2025-12-31T00:00:00Z'),
    end: new Date('2025-12-31T00:00:00Z'),
  });
  assert.deepEqual(closedRatingPeriod('2026-01-05', 'week'), {
    start: new Date('2025-12-29T00:00:00Z'),
    end: new Date('2026-01-04T00:00:00Z'),
  });
  assert.deepEqual(closedRatingPeriod('2024-03-01', 'month'), {
    start: new Date('2024-02-01T00:00:00Z'),
    end: new Date('2024-02-29T00:00:00Z'),
  });
  assert.equal(closedRatingPeriod('2025-02-29', 'today'), null);
  assert.equal(closedRatingPeriod('', 'week'), null);
});

test('history preserves legacy links and prioritizes explicit period selection', () => {
  const from = (search: string) => historyPeriodFromSearch(new URLSearchParams(search));
  assert.equal(from('weeklyPage=5'), 'week');
  assert.equal(from('monthlyPage=3'), 'month');
  assert.equal(from('weeklyPage=5&period=month&dailyPage=2'), 'month');
  assert.equal(from('period=invalid'), 'today');
  assert.equal(from(''), 'today');
});

test('each score and difficulty can be sorted in both directions', () => {
  assert.equal(ratingMetrics.length, 9);
  for (const metric of ratingMetrics) {
    const initial = nextRatingOrder('', metric);
    assert.deepEqual(ratingSort(initial), { metric, descending: true });
    assert.deepEqual(ratingSort(nextRatingOrder(initial, metric)), { metric, descending: false });
  }
  assert.deepEqual(ratingSort('unknown'), { metric: 'rating', descending: true });
});

test('a ranking is one-based and a page ends on the exact multiple of its size', () => {
  assert.equal(rankPage(1, 10), 1);
  assert.equal(rankPage(30, 10), 3);
  assert.equal(rankPage(31, 10), 4);
  assert.equal(rankPage(31, 50), 1);
});

test('the current user is not pinned twice and a stale pin is ignored', () => {
  const row = { user: { username: 'me' }, rowIndex: 10 };
  const pin = { ...row, rowIndex: 11 };
  assert.equal(currentRatingRow([row], [pin], 'me'), row);
  assert.equal(currentRatingRow([], [pin], 'me'), pin);
  assert.equal(currentRatingRow([], [pin], 'other'), undefined);
  assert.equal(currentRatingRow([row], [pin]), undefined);
});
