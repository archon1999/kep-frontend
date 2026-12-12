import assert from 'node:assert/strict';
import test from 'node:test';
import { Verdicts } from '../../domain/entities/problem.entity.ts';
import { mapResumeProblem } from './resume.mapper.ts';

const attempt = {
  id: 1258,
  title: 'Django | ORM | Problem',
  lang: 'py',
  verdict: Verdicts.WrongAnswer,
};

test('only the fields needed by the practice link enter the UI', () => {
  assert.deepEqual(mapResumeProblem({ problem: { ...attempt, sourceCode: 'private' } }), attempt);
});

test('missing, malformed, pending or accepted attempts never create a link', () => {
  for (const data of [undefined, {}, { problem: null }, { problem: { ...attempt, id: 0 } }]) {
    assert.equal(mapResumeProblem(data), null);
  }
  for (const verdict of [
    Verdicts.InQueue,
    Verdicts.Running,
    Verdicts.Accepted,
    Verdicts.FakeAccepted,
    404,
  ]) {
    assert.equal(mapResumeProblem({ problem: { ...attempt, verdict } }), null);
  }
});
