import assert from 'node:assert/strict';
import test from 'node:test';
import { type ProblemStatistics, Verdicts } from '../entities/problem.entity.ts';
import { summarizeProblemActivity } from './problem-activity.ts';

const empty: ProblemStatistics = {
  attemptStatistics: [],
  languageStatistics: [],
  attemptsForSolveStatistics: [],
  topAttempts: { memory: [], time: [], sourceCodeSize: [] },
};

test('the problem tab keeps solvers, accepted submissions and language counts separate', () => {
  const stats: ProblemStatistics = {
    ...empty,
    attemptStatistics: [
      { verdict: Verdicts.WrongAnswer, verdictTitle: 'WA', value: 2, color: 'danger' },
      { verdict: Verdicts.Accepted, verdictTitle: 'AC', value: 12, color: 'success' },
      { verdict: Verdicts.RuntimeError, verdictTitle: 'RE', value: 12, color: 'danger' },
    ],
    languageStatistics: [
      { lang: 'py', langFull: 'Python', value: 9 },
      { lang: 'cpp', langFull: 'C++', value: 1 },
    ],
    attemptsForSolveStatistics: [
      { attempts: 8, value: 100 },
      { attempts: 1, value: 63 },
      { attempts: 2, value: 90 },
    ],
  };
  const result = summarizeProblemActivity(stats, 11, 2);
  assert.equal(result.participants, 13);
  assert.equal(result.attempts, 26);
  assert.equal(result.accepted, 12);
  assert.equal(result.languageTotal, 10);
  assert.equal(result.first, 63);
  assert.equal(result.median, 1);
  assert.equal(result.p90, 2);
  assert.deepEqual(
    result.curve.map((bucket) => bucket.attempts),
    [1, 2, 8],
  );
  assert.equal(stats.attemptStatistics[0].value, 2);
  assert.equal(stats.attemptsForSolveStatistics[0].attempts, 8);
});

test('empty and sparse cumulative distributions never invent a first-try solve', () => {
  const result = summarizeProblemActivity(empty, 0, 0);
  assert.equal(result.attempts, 0);
  assert.equal(result.participants, 0);
  assert.equal(result.median, undefined);
  assert.equal(result.p90, undefined);
  const single = summarizeProblemActivity(
    { ...empty, attemptsForSolveStatistics: [{ attempts: 4, value: 100 }] },
    1,
    0,
  );
  assert.equal(single.first, 0);
  assert.equal(single.median, 4);
  assert.equal(single.p90, 4);
});
