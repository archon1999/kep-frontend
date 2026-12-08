import assert from 'node:assert/strict';
import test from 'node:test';
import { type AttemptListItem, Verdicts } from '../entities/problem.entity.ts';
import { getFailedTestAction } from './failed-test.ts';

const owner = { username: 'owner' };
const attempt: AttemptListItem = {
  id: 123,
  user: owner,
  problemId: 1,
  problemTitle: 'Sum',
  lang: 'cpp',
  langFull: 'C++',
  verdict: Verdicts.WrongAnswer,
  verdictTitle: 'Wrong answer',
  testCaseNumber: 12,
  canTestView: true,
};

test('the verdict protocol allows an authorized failed test with or without a summary', () => {
  const view = { type: 'view', number: 12 };
  assert.deepEqual(getFailedTestAction(attempt, owner), view);
  assert.deepEqual(
    getFailedTestAction(
      { ...attempt, judgeSummary: { mode: 'batch', groups: [], subtasks: [] } },
      owner,
    ),
    view,
  );
});

test('contest, grouped, pending, accepted and first-test rows never offer test access', () => {
  const excluded: Partial<AttemptListItem>[] = [
    { contestId: 2 },
    { contestProblemSymbol: 'B' },
    { judgeSummary: { mode: 'ioi', groups: [], subtasks: [] } },
    { judgeSummary: { mode: 'grader', groups: [], subtasks: [] } },
    { verdict: Verdicts.Accepted },
    { verdict: Verdicts.FakeAccepted },
    { verdict: Verdicts.Running },
    { verdict: Verdicts.InQueue },
    { testCaseNumber: 1 },
    { testCaseNumber: null },
  ];
  for (const patch of excluded) {
    assert.equal(getFailedTestAction({ ...attempt, ...patch }, owner), null);
    assert.equal(
      getFailedTestAction(
        { ...attempt, ...patch, canTestView: false, testCaseKepcoinValue: 1 },
        owner,
      ),
      null,
    );
  }
});

test('a priced test keeps the purchase gate and becomes viewable after purchase', () => {
  const locked = { ...attempt, canTestView: false, testCaseKepcoinValue: 4 };
  assert.equal(getFailedTestAction(locked, { username: 'another' }), null);
  assert.equal(getFailedTestAction(locked, null), null);
  assert.equal(getFailedTestAction({ ...attempt, canTestView: false }, owner), null);
  const purchase = { type: 'purchase', number: 12, price: 4 };
  assert.deepEqual(getFailedTestAction(locked, owner), purchase);
  assert.deepEqual(getFailedTestAction(locked, { isSuperuser: true }), purchase);
  assert.deepEqual(getFailedTestAction({ ...locked, canTestView: true }, owner), {
    type: 'view',
    number: 12,
  });
});
