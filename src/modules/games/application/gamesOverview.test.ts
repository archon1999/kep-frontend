import assert from 'node:assert/strict';
import { test } from 'node:test';
import { type GameId, type GamesLeaderboard, gameIds } from '../domain/entities/games.types.ts';
import { guestOverview, loadGamesOverview } from './gamesOverview.ts';
import { bestKey } from './scorePersistence.ts';

const ranking = (gameId: GameId, username?: string): GamesLeaderboard => ({
  gameId,
  top: [],
  totalPlayers: 20,
  currentUser: username
    ? {
        rank: 12,
        username,
        userId: 123,
        avatar: null,
        score: 600,
        isCurrentUser: true,
        isTopThree: false,
      }
    : null,
});

test('the guest overview only reads valid guest scores and does not claim or write them', () => {
  const values = new Map([
    [bestKey('bug-hunt', 'guest'), '600'],
    [bestKey('logic-circuit', 'alice'), '900'],
    [bestKey('math-compare', 'guest'), '1200'],
    [bestKey('number-sequence', 'guest'), 'invalid'],
    [bestKey('keppy-world', 'guest'), '1000'],
  ]);
  const overview = guestOverview({
    getItem: (key) => values.get(key) ?? null,
    setItem: () => assert.fail('unexpected write'),
    removeItem: () => assert.fail('unexpected claim'),
  });
  assert.equal(overview.playedCount, 2);
  assert.deepEqual(overview.bestByGame, { 'bug-hunt': 600, 'keppy-world': 1000 });
});

test('unavailable storage does not prevent the guest from browsing', () => {
  const blocked = () => {
    throw new Error('blocked');
  };
  assert.deepEqual(
    guestOverview({ getItem: blocked, setItem: blocked, removeItem: blocked }).bestByGame,
    {},
  );
});

test('a failed leaderboard leaves other records available without mixing accounts', async () => {
  const result = await loadGamesOverview('alice', async (id) => {
    if (id === 'quick-math') throw new Error('offline');
    if (id === 'bug-hunt') return ranking(id, 'bob');
    if (id === 'memory-grid') return ranking(id);
    return ranking(id, 'alice');
  });
  assert.deepEqual(result.unavailable, ['quick-math']);
  assert.equal(result.playedCount, gameIds.length - 3);
  assert.equal(result.bestByGame['bug-hunt'], undefined);
  assert.equal(result.bestByGame['memory-matrix'], 600);
});

test('an empty history and an unavailable service yield distinct states', async () => {
  const result = await loadGamesOverview('alice', async (id) => ranking(id));
  assert.equal(result.playedCount, 0);
  assert.deepEqual(result.unavailable, []);
  await assert.rejects(
    loadGamesOverview('alice', async () => {
      throw new Error('offline');
    }),
  );
});
