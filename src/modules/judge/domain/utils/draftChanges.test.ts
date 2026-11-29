import assert from 'node:assert/strict';
import test from 'node:test';
import { reconcileDraft } from './draftChanges.ts';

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
