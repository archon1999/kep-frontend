import assert from 'node:assert/strict';
import test from 'node:test';
import { validationMessages } from './validationMessages.ts';

const labels: Record<string, string> = {
  arenaAvailability: '{{available}} of {{needed}} questions available',
  pool_time_limit: 'Excluded by time limit · {{n}}',
  pool: 'Question pool',
  duplicate: 'Duplicate choice',
  validator: 'Validator',
  hiddenNumber: 'Hidden test {{n}}',
  invalidCase: 'Input rejected',
  rejected_case: 'Validator rejected test',
};
const translate = (key: string, values: Record<string, number> = {}) =>
  (labels[key] ?? 'judge.' + key).replace(/{{(\w+)}}/g, (_, v: string) => String(values[v]));

test('new reports and previously saved availability errors display localized counts', () => {
  const header = '8 of 10 questions available';
  assert.deepEqual(validationMessages({ pool: 'compatible_questions 8/10' }, translate), [header]);
  assert.deepEqual(
    validationMessages({ pool: ['compatible_questions 8/10', 'pool_time_limit 2'] }, translate),
    [header, 'Excluded by time limit · 2'],
  );
});

test('other errors keep their field names, test numbers, and literal server details', () => {
  assert.deepEqual(
    validationMessages({ validator: 'rejected_case 2' }, translate, [
      { group: 'sample', index: 1 },
      { group: 'hidden', index: 1 },
    ]),
    ['Validator · Hidden test 1 · Input rejected'],
  );
  assert.deepEqual(
    validationMessages({ pool: ['duplicate'], validator: 'rejected_case 3' }, translate),
    ['Question pool · Duplicate choice', 'Validator · Validator rejected test 3'],
  );
  assert.deepEqual(validationMessages({ detail: 'Invalid schedule.' }, translate), [
    'Invalid schedule.',
  ]);
});
