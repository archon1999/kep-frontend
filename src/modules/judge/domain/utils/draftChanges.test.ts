import assert from 'node:assert/strict';
import test from 'node:test';
import { reconcileDraft } from './draftChanges.ts';

test('translations merge independently, including additions and removals', () => {
  const base = { title: 'P', input: { uz: 'Eski', ru: 'Ввод' } };
  const local = { title: 'P', input: { uz: 'Yangi' } };
  const latest = { title: 'P', input: { ...base.input, en: 'Input' } };
  assert.deepEqual(reconcileDraft(base, local, latest, {}), {
    merged: { title: 'P', input: { uz: 'Yangi', en: 'Input' } },
    overlaps: [],
  });
});

test('choosing the conflicting language preserves edits to other languages', () => {
  const base = { title: 'P', body: { uz: 'a' } };
  const local = { title: 'P', body: { uz: 'b', ru: 'в' } };
  const latest = { title: 'P', body: { uz: 'c', en: 'd' } };
  assert.deepEqual(reconcileDraft(base, local, latest, {}).overlaps, ['body.uz']);
  assert.deepEqual(reconcileDraft(base, local, latest, { 'body.uz': 'local' }).merged.body, {
    uz: 'b',
    ru: 'в',
    en: 'd',
  });
  assert.deepEqual(reconcileDraft(base, local, latest, { 'body.uz': 'latest' }).merged.body, {
    uz: 'c',
    ru: 'в',
    en: 'd',
  });
});

test('independent edits and field removals survive a concurrent save', () => {
  const base = { title: 'A', time: 100, body: { uz: 'a' } };
  const local = { title: 'B', body: { uz: 'a' } };
  const latest = { ...base, body: { uz: 'b' } };
  const result = reconcileDraft(base, local, latest, {});
  assert.deepEqual(result, { merged: { title: 'B', body: { uz: 'b' } }, overlaps: [] });
});

test('overlapping edits require a deliberate choice, including structured fields', () => {
  const base = { title: 'Base', body: { en: 'x', uz: 'a' } };
  const local = { title: 'Mine', body: { uz: 'a', en: 'x' } };
  const latest = { title: 'Published', body: { en: 'y', uz: 'a' } };
  assert.deepEqual(reconcileDraft(base, local, latest, {}).overlaps, ['title']);
  assert.deepEqual(reconcileDraft(base, local, latest, { title: 'local' }).merged, {
    ...latest,
    title: 'Mine',
  });
  assert.deepEqual(reconcileDraft(base, local, latest, { title: 'latest' }).merged, latest);
});
