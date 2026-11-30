import assert from 'node:assert/strict';
import test from 'node:test';
import { resolverCues } from './resolverPlaybackTiming.ts';

for (const rate of [0.5, 1, 2]) {
  test(`at ${rate}× each reveal and placement pauses on the new row before disclosure`, () => {
    const reveal = resolverCues('reveal', rate, true, false);
    const place = resolverCues('place', rate, false, false);
    assert.deepEqual(
      reveal.map((c) => c.phase),
      ['focus', 'opening', 'result', 'move'],
    );
    assert.deepEqual(
      place.map((c) => c.phase),
      ['focus', 'presenting', 'card', 'closing'],
    );
    assert.equal(reveal[0].ms, 1800 / rate);
    assert.equal(place[0].ms, reveal[0].ms);
    assert.equal(place[1].ms, undefined);
    assert.ok((reveal[0].ms ?? 0) > (reveal[2].ms ?? 0) + (reveal[3].ms ?? 0));
    assert.ok((place[0].ms ?? 0) >= (place[2].ms ?? 0) + (place[3].ms ?? 0));
    assert.equal(
      resolverCues('reveal', rate, false, false).find((cue) => cue.phase === 'move')?.ms,
      0,
    );
  });
}

test('reduced motion keeps the reading pause and omits the fold, movement and fade', () => {
  assert.deepEqual(
    resolverCues('reveal', 1, true, true).map((c) => c.ms),
    [1800, 0, 260, 0],
  );
  assert.deepEqual(
    resolverCues('place', 1, false, true).map((c) => c.ms),
    [1800, undefined, 1040, 0],
  );
});
