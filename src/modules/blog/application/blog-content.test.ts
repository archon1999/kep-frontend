import assert from 'node:assert/strict';
import { test } from 'node:test';
import { blogExcerpt } from './blog-content.ts';

test('blog previews omit partial entities cut by the API', () => {
  assert.equal(blogExcerpt('Laravel PHP bo&#...'), 'Laravel PHP bo…');
  assert.equal(blogExcerpt('O&#3...'), 'O…');
  assert.equal(blogExcerpt('New&nbsp...'), 'New…');
  assert.equal(blogExcerpt('Code&#x2...'), 'Code…');
});

test('previews preserve readable punctuation and strip markup', () => {
  assert.equal(blogExcerpt('<p>A & B</p>'), 'A & B');
  assert.equal(blogExcerpt('one...'), 'one...');
  assert.equal(blogExcerpt('R&D...'), 'R&D...');
  assert.equal(blogExcerpt(null), '');
});
