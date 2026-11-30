import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getNewYear,
  newYearEffects,
  readNewYearPreferences,
  resolveNewYearEffect,
  setNewYearPreferences,
} from './newYearPreferences.ts';

test('missing or malformed holiday preferences start quietly and accept valid saved fields independently', () => {
  for (const raw of [null, '{', 'null', '"tree"']) {
    assert.deepEqual(readNewYearPreferences(raw), { mode: 'tree', sound: false, volume: 45 });
  }
  assert.deepEqual(readNewYearPreferences('{"mode":"old","sound":"on","volume":130}'), {
    mode: 'tree',
    sound: false,
    volume: 100,
  });
  assert.deepEqual(readNewYearPreferences('{"mode":"off","sound":true,"volume":0}'), {
    mode: 'off',
    sound: true,
    volume: 0,
  });
});

test('random always selects a different real decoration and volume changes keep that selection', () => {
  for (const effect of newYearEffects) {
    assert.equal(resolveNewYearEffect(effect), effect);
    const next = resolveNewYearEffect('random', effect);
    assert.ok(next && newYearEffects.includes(next));
    assert.notEqual(next, effect);
  }
  assert.equal(resolveNewYearEffect('off'), null);
  const first = setNewYearPreferences({ mode: 'random' });
  const quieter = setNewYearPreferences({ volume: 15 });
  assert.equal(quieter.effect, first.effect);
  assert.equal(quieter.revision, first.revision);
  assert.notEqual(setNewYearPreferences({ mode: 'random' }).effect, first.effect);
  setNewYearPreferences({ mode: 'off' });
  assert.equal(getNewYear().effect, null);
});
