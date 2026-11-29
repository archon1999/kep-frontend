import assert from 'node:assert/strict';
import test from 'node:test';
import { isChoiceQuestion, optionsForTextAnswer, suggestedDistractors } from './questionOptions.ts';

const accepted = { text: { uz: 'To‘rt', en: 'Four' }, correct: true };
const wrong = { text: { uz: 'Besh', en: 'Five' }, correct: false };

test('switching to text accepts only the marked answers and keeps their translations', () => {
  assert.deepEqual(optionsForTextAnswer([wrong, accepted]), [accepted]);
  assert.deepEqual(optionsForTextAnswer([wrong]), [{ text: {}, correct: true }]);
  assert.deepEqual([undefined, 1, '2', 3, '3', 99].map(isChoiceQuestion), [
    true,
    true,
    true,
    false,
    false,
    false,
  ]);
});

test('suggestions cannot duplicate a saved answer, be marked correct, or exceed the option limits', () => {
  const proposal = ' four \nEight\n eight \n\n' + 'x'.repeat(256) + '\n Six';
  assert.deepEqual(suggestedDistractors([accepted, wrong], 'en', proposal), [
    { text: { en: 'Eight' }, correct: false },
    { text: { en: 'Six' }, correct: false },
  ]);
  assert.equal(suggestedDistractors(Array(11).fill(wrong), 'uz', 'Boshqa\nYana').length, 1);
  assert.deepEqual(suggestedDistractors(Array(12).fill(wrong), 'uz', 'Boshqa'), []);
});
