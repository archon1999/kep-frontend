import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getNewYear,
  newYearEffects,
  readNewYearPreferences,
  resolveNewYearEffect,
  setNewYearPreferences,
} from './newYearPreferences.ts';

test('missing or malformed holiday preferences default to random and accept valid saved fields independently', () => {
  const musicDefaults = { music: false, musicVolume: 30 };
  for (const raw of [null, '{', 'null', '"tree"', '{}']) {
    assert.deepEqual(readNewYearPreferences(raw), {
      mode: 'random',
      sound: false,
      volume: 45,
      ...musicDefaults,
    });
  }
  assert.deepEqual(readNewYearPreferences('{"mode":"old","sound":"on","volume":130}'), {
    mode: 'random',
    sound: false,
    volume: 100,
    ...musicDefaults,
  });
  assert.deepEqual(readNewYearPreferences('{"mode":"off","sound":true,"volume":0}'), {
    mode: 'off',
    sound: true,
    volume: 0,
    ...musicDefaults,
  });
  for (const mode of [...newYearEffects, 'random']) {
    assert.equal(readNewYearPreferences(JSON.stringify({ mode })).mode, mode);
  }
  assert.deepEqual(
    readNewYearPreferences('{"mode":"snow","music":true,"musicVolume":26.5,"volume":0}'),
    {
      mode: 'snow',
      sound: false,
      volume: 0,
      music: true,
      musicVolume: 27,
    },
  );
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
  const musicOnly = setNewYearPreferences({ sound: false, music: true, musicVolume: 65 });
  assert.equal(musicOnly.effect, first.effect);
  assert.equal(musicOnly.revision, first.revision);
  assert.equal(musicOnly.volume, 15);
  assert.notEqual(setNewYearPreferences({ mode: 'random' }).effect, first.effect);
  setNewYearPreferences({ mode: 'off' });
  assert.equal(getNewYear().effect, null);
});
