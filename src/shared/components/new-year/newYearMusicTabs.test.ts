import assert from 'node:assert/strict';
import { EventEmitter, once } from 'node:events';
import test from 'node:test';
import { NewYearMusicTabs } from './newYearMusicTabs.ts';

test(
  'a second tab follows the playlist until a user takes over playback',
  { timeout: 5000 },
  async (t) => {
    const changes = new EventEmitter();
    const original = new NewYearMusicTabs((track) => changes.emit('original', track));
    t.after(() => original.close());
    original.playing(0);

    const discovery = once(changes, 'second');
    const second = new NewYearMusicTabs((track) => changes.emit('second', track));
    t.after(() => second.close());
    assert.deepEqual(await discovery, [0]);
    assert.equal(second.playingElsewhere, true);

    const nextSong = once(changes, 'second');
    original.playing(1);
    assert.deepEqual(await nextSong, [1]);
    assert.equal(original.playingElsewhere, false);

    const takeover = once(changes, 'original');
    second.takeOver();
    second.playing(2);
    assert.deepEqual(await takeover, [2]);
    assert.equal(original.playingElsewhere, true);
    assert.equal(second.playingElsewhere, false);
  },
);
