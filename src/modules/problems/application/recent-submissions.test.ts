import assert from 'node:assert/strict';
import test from 'node:test';
import { Verdicts } from '../domain/entities/problem.entity.ts';
import {
  onPracticeVerdict,
  rememberSubmittedAttempt,
  reportAttemptVerdict,
  watchSubmissionFeedback,
} from './recent-submissions.ts';

const owner = 'solver';

test('only a finished verdict for the active account refreshes the practice shortcut', () => {
  let changes = 0;
  const stop = onPracticeVerdict(owner, () => changes++);
  rememberSubmittedAttempt(991, 'another');
  reportAttemptVerdict(accepted(991, 'another'), 'another');
  rememberSubmittedAttempt(992, owner);
  assert.equal(changes, 0);
  reportAttemptVerdict({ ...accepted(992), verdict: Verdicts.WrongAnswer }, owner);
  assert.equal(changes, 1);
  stop();
  rememberSubmittedAttempt(993, owner);
  reportAttemptVerdict(accepted(993), owner);
  assert.equal(changes, 1);
});
const accepted = (id: number, username = owner) => ({
  id,
  user: { username },
  verdict: Verdicts.Accepted,
});

test('an already judged submit can announce once, including when a socket replays its result', () => {
  rememberSubmittedAttempt(51, owner);
  assert.equal(reportAttemptVerdict(accepted(51), owner), true);
  assert.equal(reportAttemptVerdict(accepted(51), owner, Verdicts.Running), false);
  assert.equal(reportAttemptVerdict(accepted(51), owner), false);
});

test('a visible pending attempt can announce when it becomes accepted and history stays silent', () => {
  assert.equal(reportAttemptVerdict(accepted(52), owner, Verdicts.Accepted), false);
  assert.equal(reportAttemptVerdict(accepted(52), owner, Verdicts.Running), true);
  assert.equal(reportAttemptVerdict(accepted(52), owner, Verdicts.Running), false);
});

test('an old submission receipt cannot turn history into a fresh acceptance', (t) => {
  const clock = t.mock.method(Date, 'now', () => 100);
  rememberSubmittedAttempt(53, owner);
  clock.mock.mockImplementation(() => 100 + 15 * 60_000);
  assert.equal(reportAttemptVerdict(accepted(53), owner), false);
});

test('only genuine Accepted verdicts on visible attempts owned by the viewer can announce', () => {
  const attempt = accepted(54);
  rememberSubmittedAttempt(attempt.id, owner);
  const silentAttempts = [
    { ...attempt, verdict: Verdicts.FakeAccepted },
    { ...attempt, verdict: Verdicts.WrongAnswer },
    { ...attempt, verdict: Verdicts.PartialSolution },
    { ...attempt, user: { username: 'other' } },
    { ...attempt, canView: false },
  ];
  for (const silent of silentAttempts) {
    assert.equal(reportAttemptVerdict(silent, owner, Verdicts.InQueue), false);
  }
  assert.equal(reportAttemptVerdict(attempt, undefined, Verdicts.InQueue), false);
  assert.equal(reportAttemptVerdict(attempt, owner, Verdicts.InQueue), true);
});

test('a submission receipt that arrives after its acceptance keeps the verdict claimed', () => {
  const attempt = accepted(55);
  assert.equal(reportAttemptVerdict(attempt, owner, Verdicts.InQueue), true);
  rememberSubmittedAttempt(attempt.id, owner);
  assert.equal(reportAttemptVerdict(attempt, owner), false);
});

test('an acceptance reported by the table cancels the fallback read', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const username = 'socket-solver';
  const read = t.mock.fn(async (id: number) => accepted(id, username));
  const announce = t.mock.fn((_id: number) => {});
  t.after(watchSubmissionFeedback(username, read, announce));

  rememberSubmittedAttempt(56, username);
  reportAttemptVerdict(accepted(56, username), username);
  reportAttemptVerdict(accepted(56, username), username, Verdicts.Running);
  t.mock.timers.tick(5_000);

  assert.equal(read.mock.callCount(), 0);
  assert.deepEqual(announce.mock.calls.map(({ arguments: [id] }) => id), [56]);
});

test('a submission hidden from the table can finish through the exact attempt read', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const username = 'filtered-solver';
  const read = t.mock.fn(async (id: number) => ({
    ...accepted(id, username),
    verdict: Verdicts.Running,
  }));
  read.mock.mockImplementationOnce(async () => {
    throw new Error('Network unavailable');
  });
  const announce = t.mock.fn((_id: number) => {});
  t.after(watchSubmissionFeedback(username, read, announce));

  rememberSubmittedAttempt(57, 'other');
  rememberSubmittedAttempt(58, username);
  t.mock.timers.tick(1_500);
  await Promise.resolve();
  t.mock.timers.tick(2_500);
  await Promise.resolve();
  assert.equal(announce.mock.callCount(), 0);

  read.mock.mockImplementation(async (id) => accepted(id, username));
  t.mock.timers.tick(4_000);
  await Promise.resolve();
  reportAttemptVerdict(accepted(58, username), username, Verdicts.Running);
  t.mock.timers.tick(60_000);

  assert.deepEqual(read.mock.calls.map(({ arguments: [id] }) => id), [58, 58, 58]);
  assert.deepEqual(announce.mock.calls.map(({ arguments: [id] }) => id), [58]);
});

test('a terminal non-AC verdict stops checks and an in-flight read stops on sign-out', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const username = 'wrong-answer-solver';
  const read = t.mock.fn(async (id: number) => ({
    ...accepted(id, username),
    verdict: Verdicts.WrongAnswer,
  }));
  const announce = t.mock.fn((_id: number) => {});
  const stop = watchSubmissionFeedback(username, read, announce);
  t.after(stop);

  rememberSubmittedAttempt(59, username);
  t.mock.timers.tick(1_500);
  await Promise.resolve();
  t.mock.timers.tick(60_000);
  assert.equal(read.mock.callCount(), 1);

  read.mock.mockImplementation(async (id) => accepted(id, username));
  rememberSubmittedAttempt(60, username);
  t.mock.timers.tick(1_500);
  stop();
  await Promise.resolve();
  t.mock.timers.tick(60_000);
  assert.equal(read.mock.callCount(), 2);
  assert.equal(announce.mock.callCount(), 0);
});

test('feedback mounted late picks up pending and accepted receipts once', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const username = 'late-solver';
  const read = t.mock.fn(async (id: number) => accepted(id, username));
  const announce = t.mock.fn((_id: number) => {});

  rememberSubmittedAttempt(61, username);
  reportAttemptVerdict(accepted(61, username), username);
  rememberSubmittedAttempt(62, username);
  const stop = watchSubmissionFeedback(username, read, announce);
  t.after(stop);
  t.mock.timers.tick(1_500);
  await Promise.resolve();
  stop();

  t.after(watchSubmissionFeedback(username, read, announce));
  t.mock.timers.tick(1_500);
  assert.deepEqual(read.mock.calls.map(({ arguments: [id] }) => id), [62]);
  assert.deepEqual(announce.mock.calls.map(({ arguments: [id] }) => id), [61, 62]);
});
