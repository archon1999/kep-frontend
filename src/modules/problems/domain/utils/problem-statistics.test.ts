import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calendarDays,
  calendarWeeks,
  orderedTimes,
  recentDays,
  summarizeDays,
} from './problem-statistics.ts';

test('recent solves end on the server calendar date even across the new year', () => {
  const days = recentDays([0, 3, 2, 0, 1], '2026-01-02T00:15:00+05:00');
  assert.equal(days[0].date, '2025-12-29');
  assert.equal(days[4].date, '2026-01-02');
  assert.deepEqual(summarizeDays(days), { total: 6, active: 3, longest: 2, peak: 3 });
  assert.deepEqual(summarizeDays([]), { total: 0, active: 0, longest: 0, peak: 0 });
});

test('missing days interrupt streaks, the recent window includes exactly 365 dates', () => {
  const days = calendarDays(
    [
      { date: '2024-02-28', solved: 3 },
      { date: '2024-03-01', solved: 1 },
      { date: '2023-03-02', solved: 2 },
    ],
    '2024-03-01',
  );
  assert.equal(days.length, 365);
  assert.equal(days[0].date, '2023-03-03');
  assert.deepEqual(days[363], { date: '2024-02-29', solved: 0 });
  assert.deepEqual(summarizeDays(days), { total: 4, active: 2, longest: 1, peak: 3 });
});

test('Monday-first calendars include each day once at every viewport size', () => {
  for (const year of [2023, 2024, 2025, 2026]) {
    const days = calendarDays([], '', year);
    assert.equal(days.length, year === 2024 ? 366 : 365);
    assert.equal(days[days.length - 1].date, year + '-12-31');
    for (const parts of [1, 2, 3]) {
      const groups = calendarWeeks(days, parts);
      assert.equal(groups.length, parts);
      const cells = groups.flatMap((group) => group.cells);
      assert.equal(
        cells.findIndex(Boolean),
        ({ 2023: 6, 2024: 0, 2025: 2, 2026: 3 } as Record<number, number>)[year],
      );
      assert.deepEqual(cells.filter(Boolean), days);
    }
  }
});

test('time groups include inactive bins and handle both June names', () => {
  const weekday = orderedTimes('weekday', [
    { label: 'Sunday', solved: 7 },
    { label: 'Monday', solved: 2 },
  ]);
  assert.deepEqual(
    weekday.map((day) => day.solved),
    [2, 0, 0, 0, 0, 0, 7],
  );
  assert.equal(orderedTimes('period', [{ label: '09:00-12:59', solved: 3 }])[2].solved, 3);
  assert.deepEqual(orderedTimes('month', [{ label: 'Jun', solved: 4 }])[5], {
    label: 'June',
    solved: 4,
  });
  assert.equal(orderedTimes('month', [{ label: 'June', solved: 4 }])[5].solved, 4);
});
