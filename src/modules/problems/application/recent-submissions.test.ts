import assert from 'node:assert/strict';
import test from 'node:test';
import { claimRecentAcceptance, rememberSubmittedAttempt } from './recent-submissions.ts';

test('an already judged submit can celebrate once, including when a socket replays its result', () => {
  rememberSubmittedAttempt(51);
  assert.equal(claimRecentAcceptance(51, false), true);
  assert.equal(claimRecentAcceptance(51, true), false);
  assert.equal(claimRecentAcceptance(51, false), false);
});

test('history cannot celebrate, but a visible pending attempt can celebrate when it finishes', () => {
  assert.equal(claimRecentAcceptance(52, false), false);
  assert.equal(claimRecentAcceptance(52, true), true);
  assert.equal(claimRecentAcceptance(52, true), false);
});

test('an old submission receipt cannot turn history into a fresh celebration', (t) => {
  const clock = t.mock.method(Date, 'now', () => 100);
  rememberSubmittedAttempt(53);
  clock.mock.mockImplementation(() => 100 + 15 * 60_000);
  assert.equal(claimRecentAcceptance(53, false), false);
});
