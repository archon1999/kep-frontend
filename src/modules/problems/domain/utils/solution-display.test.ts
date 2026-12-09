import assert from 'node:assert/strict';
import test from 'node:test';
import { solutionChoices, solutionSource } from './solution-display.ts';

const codes = [
  { lang: 'py', code: '1' },
  { lang: 'cpp', code: '2' },
  { lang: 'py', code: '3' },
  { lang: 'c', code: ' ' },
];
const languages = [
  { lang: 'cpp', langFull: 'C++ 23' },
  { lang: 'py', langFull: 'Python' },
];

test('code choices preserve variants, respect the editor, and never mutate the source', () => {
  const { active, choices } = solutionChoices(codes, languages, '', 'py');
  assert.deepEqual(
    choices.map((item) => item.label),
    ['C++ 23', 'Python', 'Python #2'],
  );
  assert.equal(active.code, '1');
  assert.equal(solutionChoices(codes, languages, 'py-2', 'cpp').active.code, '3');
  assert.equal(solutionChoices(codes, languages, 'missing').active.code, '2');
  assert.equal(codes[0].lang, 'py');
  assert.equal(solutionChoices([], languages, '').active, undefined);
});

test('code is text even if a solution or language contains markup', () => {
  const html = solutionSource({ lang: 'py', code: 'if a < b:\n    print("</code><script>&")' });
  assert.match(html, /language-python/);
  assert.match(html, /&lt;script&gt;&amp;/);
  assert.doesNotMatch(html, /<script>/);
  assert.match(solutionSource({ lang: '"><img>', code: 'x' }), /language-plaintext/);
});
