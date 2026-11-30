import assert from 'node:assert/strict';
import test from 'node:test';
import { type ResolverRow, buildResolver, resolverBoardAt } from './contestResolver.ts';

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
test('an ascending row leaves the current slot and is announced only after its place is settled', () => {
  const data = {
    problems: ['A', 'B'],
    rows: [
      {
        id: 1,
        name: 'Leader',
        tieOrder: 0,
        problems: [cell('A', 4)],
        finalPoints: 4,
        finalPenalties: 0,
      },
      {
        id: 2,
        name: 'Waiting',
        tieOrder: 1,
        problems: [cell('A', 1), cell('B', 0, 0, 1)],
        finalPoints: 1,
        finalPenalties: 0,
      },
      {
        id: 3,
        name: 'Climber',
        tieOrder: 2,
        problems: [cell('A', 0, 0, 2)],
        finalPoints: 2,
        finalPenalties: 0,
      },
    ],
    resolutions: [
      { id: 2, problem: cell('B') },
      { id: 3, problem: cell('A', 2) },
    ],
  };
  const plan = buildResolver(data);
  assert.deepEqual(
    plan.frames.map((f) => [f.kind, f.id, f.anchorIndex]),
    [
      ['reveal', 3, 2],
      ['reveal', 2, 2],
      ['place', 2, 2],
      ['place', 3, 1],
      ['place', 1, 0],
    ],
  );
  const final = resolverBoardAt(plan.initial, plan.steps, plan.steps.length);
  for (const frame of plan.frames) {
    if (frame.kind !== 'place') continue;
    for (let cursor = frame.revealed; cursor <= plan.steps.length; cursor++) {
      const row: ResolverRow = resolverBoardAt(plan.initial, plan.steps, cursor).find(
        (r) => r.id === frame.id,
      )!;
      assert.ok(Object.values(row.cells).every((c) => !c.pendingCount));
      assert.equal(row.rank, final.find((r) => r.id === frame.id)?.rank);
    }
  }
});

test('two pending cells and a later score correction delay the final-place card', () => {
  const plan = buildResolver({
    problems: ['A', 'B'],
    rows: [
      {
        id: 1,
        name: 'First',
        tieOrder: 0,
        problems: [cell('A', 5, 0, 1)],
        finalPoints: 0,
        finalPenalties: 0,
      },
      {
        id: 2,
        name: 'Second',
        tieOrder: 1,
        problems: [cell('A', 0, 0, 1), cell('B', 0, 0, 1)],
        finalPoints: 1,
        finalPenalties: 0,
      },
    ],
    resolutions: [
      { id: 2, problem: cell('A', 1) },
      { id: 2, problem: cell('B') },
      { id: 1, problem: cell('A') },
    ],
  });
  assert.ok(plan.complete);
  assert.deepEqual(
    plan.frames.filter((f) => f.kind === 'place').map((f) => [f.id, f.revealed, f.anchorIndex]),
    [
      [1, 3, 1],
      [2, 3, 0],
    ],
  );
});

test('places with no frozen attempts appear before, between and after problem reveals', () => {
  const rows = [
    { id: 1, score: 9, final: 9 },
    { id: 2, score: 5, final: 10, pending: true },
    { id: 3, score: 3, final: 3 },
    { id: 4, score: 2, final: 2, pending: true },
    { id: 5, score: 0, final: 0 },
  ];
  const plan = buildResolver({
    problems: ['A'],
    rows: rows.map(({ id, score, final, pending }) => ({
      id,
      name: String(id),
      tieOrder: id,
      problems: score ? [cell('A', score, 0, pending ? 1 : 0)] : [],
      finalPoints: final,
      finalPenalties: 0,
    })),
    resolutions: [
      { id: 2, problem: cell('A', 10) },
      { id: 4, problem: cell('A', 2) },
    ],
  });
  assert.ok(plan.complete);
  assert.deepEqual(
    plan.frames.map((frame) => [frame.kind, frame.id, frame.revealed]),
    [
      ['place', 5, 0],
      ['reveal', 4, 1],
      ['place', 4, 1],
      ['place', 3, 1],
      ['reveal', 2, 2],
      ['place', 1, 2],
      ['place', 2, 2],
    ],
  );
});

test('without any frozen attempts every contestant is announced once, including tied zeroes', () => {
  const initial = [7, 0, 0];
  const plan = buildResolver({
    problems: ['A'],
    rows: initial.map((points, id) => ({
      id,
      name: String(id),
      tieOrder: id,
      problems: points ? [cell('A', points)] : [],
      finalPoints: points,
      finalPenalties: 0,
    })),
    resolutions: [],
  });
  assert.equal(plan.steps.length, 0);
  assert.deepEqual(
    plan.frames.map((f) => [f.kind, f.id, f.revealed, plan.initial[f.anchorIndex].rank]),
    [
      ['place', 2, 0, 2],
      ['place', 1, 0, 2],
      ['place', 0, 0, 1],
    ],
  );
});

test('a reveal can move a row while its shared rank stays first', () => {
  const plan = buildResolver({
    problems: ['A'],
    rows: [0, 1].map((id) => ({
      id,
      name: String(id),
      tieOrder: id,
      problems: [cell('A', 0, 0, id)],
      finalPoints: id,
      finalPenalties: 0,
    })),
    resolutions: [{ id: 1, problem: cell('A', 1) }],
  });
  const [step] = plan.steps;
  assert.deepEqual([step.fromRank, step.toRank], [1, 1]);
  assert.deepEqual([step.sourceIndex, step.destinationIndex], [1, 0]);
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
