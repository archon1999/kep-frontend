import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getNewYear,
  newYearEffects,
  readNewYearPreferences,
  resolveNewYearEffect,
  setNewYearPreferences,
} from './newYearPreferences.ts';

test('missing or malformed holiday preferences default to pixel snow and accept valid saved fields independently', () => {
  const snowDefaults = { snowMotion: null, snowman: true, surprises: true, snowmanPosition: null };
  const musicDefaults = { music: false, musicVolume: 30, ...snowDefaults };
  for (const raw of [null, '{', 'null', '"tree"', '{}']) {
    assert.deepEqual(readNewYearPreferences(raw), {
      mode: 'snow',
      sound: false,
      volume: 45,
      ...musicDefaults,
    });
  }
  assert.deepEqual(readNewYearPreferences('{"mode":"old","sound":"on","volume":130}'), {
    mode: 'snow',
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
      ...snowDefaults,
    },
  );
});

test('snow controls migrate and persist without replaying the chosen scene', () => {
  const previous = readNewYearPreferences(
    '{"animateSnow":true,"snowman":false,"snowmanPosition":{"x":0.2,"y":0.7},"surprises":false}',
  );
  assert.equal(previous.snowMotion, true);
  assert.equal(previous.snowman, false);
  assert.equal(previous.surprises, false);
  assert.deepEqual(previous.snowmanPosition, { x: 0.2, y: 0.7 });
  assert.equal(readNewYearPreferences('{"snowmanPosition":{"x":2,"y":0}}').snowmanPosition, null);
  assert.equal(readNewYearPreferences('{"snowMotion":false,"animateSnow":true}').snowMotion, false);
  const original = setNewYearPreferences({ mode: 'snow' });
  const moved = setNewYearPreferences({ snowmanPosition: { x: 0.4, y: 0.3 }, snowMotion: false });
  assert.equal(moved.effect, 'snow');
  assert.equal(moved.revision, original.revision);
  assert.deepEqual(moved.snowmanPosition, { x: 0.4, y: 0.3 });
  setNewYearPreferences({ mode: 'off', snowMotion: null, snowmanPosition: null });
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
