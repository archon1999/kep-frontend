import assert from 'node:assert/strict';
import { test } from 'node:test';
import { gameIds } from '../../../domain/entities/games.types.ts';
import {
  gameCategories,
  gamesCatalog,
  gamesInCategory,
  nextGame,
  parseCategory,
  randomGame,
} from './gameCatalog.ts';

test('all catalog categories partition all playable games including online Keppy World', () => {
  const expected = ['world', ...gameIds].sort();
  assert.deepEqual(gamesInCategory('all').sort(), expected);
  const categories = gameCategories.filter((value) => value !== 'all');
  assert.deepEqual(categories.flatMap(gamesInCategory).sort(), expected);
  assert.deepEqual(gamesInCategory('adventure'), ['world', 'keppy-world', 'code-islands']);
});

test('only supported categories can be restored from a query or history state', () => {
  for (const value of gameCategories) assert.equal(parseCategory(value), value);
  for (const invalid of [null, 1, {}, 'missing', ['logic'], 'https://example.org', '__proto__']) {
    assert.equal(parseCategory(invalid), 'all');
  }
});

test('shuffle respects the category and avoids sign-in-only worlds for guests', (t) => {
  const random = t.mock.method(Math, 'random', () => 0);
  assert.equal(randomGame('adventure', true), 'world');
  assert.equal(randomGame('adventure', false), 'keppy-world');
  assert.equal(randomGame('all', false), 'keppy-world');
  for (const choice of [0, 0.5, 0.999999]) {
    random.mock.mockImplementation(() => choice);
    for (const category of gameCategories) {
      const guest = randomGame(category, false);
      assert.notEqual(guest, 'world');
      assert.ok(gamesInCategory(category).includes(guest));
      assert.ok(gamesInCategory(category).includes(randomGame(category, true)));
    }
  }
});

test('a completion recommends another game in the same category, including at the end', () => {
  for (const { id, category } of gamesCatalog) {
    const next = nextGame(id);
    assert.notEqual(id, next);
    assert.ok(gamesInCategory(category).includes(next));
  }
  assert.equal(nextGame('logic-circuit'), 'bug-hunt');
});
