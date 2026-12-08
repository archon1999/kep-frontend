import assert from 'node:assert/strict';
import test from 'node:test';
import { Verdicts } from '../entities/problem.entity.ts';
import { getCustomRunResult } from './custom-run.ts';

test('custom runs preserve stdout exactly, including whitespace and zero metrics', () => {
  const output = '  23 \n\n';
  const result = getCustomRunResult({
    id: 1,
    verdict: Verdicts.Accepted,
    output,
    time: 0,
    memory: 0,
  });
  assert.deepEqual(result, { output, time: 0, memory: 0, limit: undefined });
  assert.equal(getCustomRunResult({ id: 2, verdict: Verdicts.Accepted }).output, '');
});

test('limit verdicts preserve partial stdout and move limit errors out of the console', () => {
  for (const [verdict, limit] of [
    [Verdicts.TimeLimitExceeded, 'TLE'],
    [Verdicts.MemoryLimitExceeded, 'MLE'],
  ] as const) {
    assert.deepEqual(
      getCustomRunResult({
        id: 3,
        verdict,
        output: '23',
        error: 'limit reached',
        time: 42,
        memory: 1024,
      }),
      { output: '23', time: 42, memory: 1024, limit },
    );
  }
});

test('normal errors stay readable and printing a limit message does not trigger a toast', () => {
  const result = getCustomRunResult({
    id: 4,
    verdict: Verdicts.RuntimeError,
    output: 'Time limit exceeded',
    error: 'ValueError',
  });
  assert.equal(result.output, 'Time limit exceeded\nValueError');
  assert.equal(result.limit, undefined);
  assert.equal(result.memory, undefined);
  assert.equal(
    getCustomRunResult({ id: 5, verdict: Verdicts.CompilationError, error: 'error' }).output,
    'error',
  );
});
