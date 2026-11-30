import assert from 'node:assert/strict';
import test from 'node:test';
import { buildResolver, resolverBoardAt } from './contestResolver.ts';

const cell = (symbol: string, points = 0, penalties = 0, pendingCount = 0) => ({
  problemSymbol: symbol,
  points,
  penalties,
  pendingCount,
  firstAcceptedTime: null,
  attemptsCount: 0,
});
test('each reveal starts from the lowest current rank and ends at the official shared ranks', () => {
  const data = {
    problems: ['A', 'B'],
    rows: [
      {
        id: 1,
        name: 'One',
        tieOrder: 1,
        problems: [cell('A', 1, 10)],
        finalPoints: 1,
        finalPenalties: 10,
      },
      {
        id: 2,
        name: 'Two',
        tieOrder: 2,
        problems: [cell('A', 0, 0, 1)],
        finalPoints: 1,
        finalPenalties: 10,
      },
      {
        id: 3,
        name: 'Three',
        tieOrder: 3,
        problems: [cell('A', 0, 0, 1), cell('B', 0, 0, 2)],
        finalPoints: 2,
        finalPenalties: 25,
      },
    ],
    resolutions: [
      { id: 3, problem: cell('B', 1, 20) },
      { id: 2, problem: cell('A', 1, 10) },
      { id: 3, problem: cell('A', 1, 5) },
    ],
  };
  const { initial, steps, complete } = buildResolver(data);
  assert.ok(complete);
  assert.deepEqual(
    steps.map((s) => [s.id, s.symbol]),
    [
      [3, 'A'],
      [2, 'A'],
      [3, 'B'],
    ],
  );
  assert.deepEqual(
    resolverBoardAt(initial, steps, 3).map((r) => [r.id, r.rank]),
    [
      [3, 1],
      [1, 2],
      [2, 2],
    ],
  );
  assert.equal(resolverBoardAt(initial, steps, 1).find((r) => r.id === 3)?.cells.B.pendingCount, 2);
  assert.deepEqual(
    resolverBoardAt(initial, steps, 0).map((r) => r.points),
    [1, 0, 0],
  );
});
test('an empty ceremony completes and inconsistent final totals are flagged', () => {
  assert.equal(buildResolver({ problems: [], rows: [], resolutions: [] }).complete, true);
  assert.equal(
    buildResolver({
      problems: [],
      rows: [{ id: 1, name: 'X', tieOrder: 1, problems: [], finalPoints: 1, finalPenalties: 0 }],
      resolutions: [],
    }).complete,
    false,
  );
});
