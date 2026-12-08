import assert from 'node:assert/strict';
import test from 'node:test';
import { Verdicts } from '../domain/entities/problem.entity.ts';
import { claimRecentAcceptance, rememberSubmittedAttempt } from './recent-submissions.ts';

const owner = 'solver';
const accepted = (id: number) => ({ id, user: { username: owner }, verdict: Verdicts.Accepted });

test('an already judged submit can announce once, including when a socket replays its result', () => {
  rememberSubmittedAttempt(51);
  assert.equal(claimRecentAcceptance(accepted(51), owner), true);
  assert.equal(claimRecentAcceptance(accepted(51), owner, Verdicts.Running), false);
  assert.equal(claimRecentAcceptance(accepted(51), owner), false);
});

test('a visible pending attempt can announce when it becomes accepted and history stays silent', () => {
  assert.equal(claimRecentAcceptance(accepted(52), owner, Verdicts.Accepted), false);
  assert.equal(claimRecentAcceptance(accepted(52), owner, Verdicts.Running), true);
  assert.equal(claimRecentAcceptance(accepted(52), owner, Verdicts.Running), false);
});

test('an old submission receipt cannot turn history into a fresh acceptance', (t) => {
  const clock = t.mock.method(Date, 'now', () => 100);
  rememberSubmittedAttempt(53);
  clock.mock.mockImplementation(() => 100 + 15 * 60_000);
  assert.equal(claimRecentAcceptance(accepted(53), owner), false);
});

test('only genuine Accepted verdicts on visible attempts owned by the viewer can announce', () => {
  const attempt = accepted(54);
  rememberSubmittedAttempt(attempt.id);
  const silentAttempts = [
    { ...attempt, verdict: Verdicts.FakeAccepted },
    { ...attempt, verdict: Verdicts.WrongAnswer },
    { ...attempt, verdict: Verdicts.PartialSolution },
    { ...attempt, user: { username: 'other' } },
    { ...attempt, canView: false },
  ];
  for (const silent of silentAttempts) {
    assert.equal(claimRecentAcceptance(silent, owner, Verdicts.InQueue), false);
  }
  assert.equal(claimRecentAcceptance(attempt, undefined, Verdicts.InQueue), false);
  assert.equal(claimRecentAcceptance(attempt, owner, Verdicts.InQueue), true);
});

test('a submission receipt that arrives after its acceptance keeps the sound claimed', () => {
  const attempt = accepted(55);
  assert.equal(claimRecentAcceptance(attempt, owner, Verdicts.InQueue), true);
  rememberSubmittedAttempt(attempt.id);
  assert.equal(claimRecentAcceptance(attempt, owner), false);
});
