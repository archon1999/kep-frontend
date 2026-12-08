import assert from 'node:assert/strict';
import test from 'node:test';
import { getUserPresence } from './userPresence.ts';

const now = Date.parse('2026-01-01T12:00:00Z');
const minute = 60_000;
const day = 24 * 60 * minute;
const atAge = (elapsed: number) => new Date(now - elapsed).toISOString();

test('last seen moves to the next status at each time cutoff', () => {
  for (const [elapsed, status] of [
    [0, 'online'],
    [5 * minute - 1, 'online'],
    [5 * minute, 'recently'],
    [30 * minute - 1, 'recently'],
    [30 * minute, 'withinDay'],
    [day - 1, 'withinDay'],
    [day, 'withinMonth'],
    [30 * day - 1, 'withinMonth'],
    [30 * day, 'longAgo'],
  ] as const) {
    assert.equal(getUserPresence(atAge(elapsed), now), status);
  }
});

test('last seen accepts timezone offsets and leaves unavailable timestamps unclassified', () => {
  assert.equal(getUserPresence('2026-01-01T16:58:00.000000+05:00', now), 'online');
  assert.equal(getUserPresence(undefined, now), undefined);
  assert.equal(getUserPresence('yesterday', now), undefined);
});
