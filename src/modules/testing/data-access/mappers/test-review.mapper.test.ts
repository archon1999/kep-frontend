import assert from 'node:assert/strict';
import test from 'node:test';
import { reviewStatus, reviewSummary } from '../../domain/utils/test-review.ts';
import { mapTestReview } from './test-review.mapper.ts';

const base = {
  number: 1,
  type: 1,
  body: '<p>Result?</p>',
  audio: null,
  answered: true,
  correct: false,
  revised: false,
  options: [
    { text: '10', selected: true, correct: false },
    { text: '12', selected: false, correct: true },
  ],
  submitted: [],
  expected: [],
  explanation: '3 × 4 = 12',
  example: '',
};
const payload = {
  id: 4,
  test_id: 2,
  title: 'Review',
  hidden: false,
  finished: '2026-12-07',
  solved: 0,
  total: 2,
  questions: [base, { ...base, number: 2, answered: false, options: [] }],
};
test('review keeps selected and correct options distinct and preserves a zero score', () => {
  const r = mapTestReview(payload);
  assert.equal(r.testId, 2);
  assert.equal(r.solved, 0);
  assert.deepEqual(r.questions[0].options, base.options);
  assert.equal(r.questions[0].explanation, base.explanation);
  assert.deepEqual(reviewSummary(r.questions), { correct: 0, incorrect: 1, skipped: 1 });
});
test('legacy encoded tags are legible and submitted code stays literal', () => {
  const raw = 'print("&lt;tag&gt;")';
  const [q] = mapTestReview({
    ...payload,
    questions: [
      {
        ...base,
        options: [{ text: '&lt;input type=&quot;text&quot;&gt;', selected: false, correct: true }],
        submitted: [raw],
      },
    ],
  }).questions;
  assert.equal(q.options[0].text, '<input type="text">');
  assert.equal(q.submitted[0], raw);
});
test('localized review handles camel case, code, empty attempts and stored grades', () => {
  const r = mapTestReview({
    ...payload,
    test_id: undefined,
    testId: 3,
    questions: [
      {
        ...base,
        type: 7,
        correct: true,
        submitted: ['a = []'],
        example: 'a = list()',
        options: [],
      },
    ],
  });
  assert.equal(r.testId, 3);
  assert.equal(reviewStatus(r.questions[0]), 'correct');
  assert.deepEqual(r.questions[0].submitted, ['a = []']);
  assert.equal(r.questions[0].example, 'a = list()');
  assert.equal(reviewSummary([]).skipped, 0);
});
