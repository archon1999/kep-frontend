import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ReviewedQuestion } from '../entities/test-review.types.ts';
import { QuestionType } from '../enums/question-type.enum.ts';
import { compareAnswers, reviewPage } from './test-review.ts';

const item: ReviewedQuestion = {
  number: 1,
  type: QuestionType.Conformity,
  body: '',
  answered: true,
  correct: true,
  revised: false,
  options: [],
  submitted: ['two → 2', 'one → 1'],
  expected: ['one → 1', 'two → 2'],
  explanation: '',
  example: '',
};

test('review links address the original question in both complete and filtered sets', () => {
  const all = [
    item,
    { ...item, number: 3, correct: false },
    { ...item, number: 8, answered: false, correct: false },
  ];
  const selected = reviewPage(all, '8', true);
  assert.deepEqual(selected.counts, { correct: 1, incorrect: 1, skipped: 1 });
  assert.equal(selected.index, 1);
  assert.equal(selected.current.number, 8);
  assert.equal(reviewPage(all, '1', true).current.number, 3);
  assert.equal(reviewPage([item], null, true).filtered, false);
  assert.equal(reviewPage([], null, true).current, undefined);
});

test('matching pairs align by label, classifications align by member, ordering aligns by position', () => {
  assert.ok(compareAnswers(item)?.every((row) => row.matches));
  const grouped = compareAnswers({
    ...item,
    type: QuestionType.Classification,
    expected: ['A → y', 'A → x', 'B → z'],
    submitted: ['B → z', 'B → x', 'A → y'],
  });
  assert.deepEqual(
    grouped?.map((r) => r.matches),
    [true, false, true],
  );
  assert.deepEqual(grouped?.[1], { label: 'x', expected: 'A', mine: 'B', matches: false });
  const steps = compareAnswers({
    ...item,
    type: QuestionType.Ordering,
    expected: ['a', 'b', 'c'],
    submitted: ['a', 'c', 'b'],
  });
  assert.deepEqual(
    steps?.map((r) => r.matches),
    [true, false, false],
  );
  assert.equal(compareAnswers({ ...item, submitted: ['A → B → C'] }), null);
  assert.equal(compareAnswers({ ...item, revised: true }), null);
  assert.ok(compareAnswers({ ...item, submitted: [] })?.every((row) => row.mine === undefined));
});
