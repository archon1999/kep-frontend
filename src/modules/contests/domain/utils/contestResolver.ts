import type { ContestProblemInfo } from '../entities/contest-problem.entity.ts';
import type { ResolverData } from '../entities/contest-resolver.types.ts';

export interface ResolverRow {
  id: number;
  name: string;
  fullName?: string;
  avatar?: string | null;
  tieOrder: number;
  rank: number;
  points: number;
  penalties: number;
  cells: Record<string, ContestProblemInfo>;
}

export interface Reveal {
  id: number;
  symbol: string;
  result: ContestProblemInfo;
  fromRank: number;
  toRank: number;
  sourceIndex: number;
  gained: number;
}

export type ResolverFrame =
  | { kind: 'reveal'; revealed: number; id: number; anchorIndex: number }
  | { kind: 'place'; revealed: number; id: number; anchorIndex: number; lastReveal: number };

function rankRows(rows: ResolverRow[]) {
  const ordered = [...rows].sort(
    (a, b) => b.points - a.points || a.penalties - b.penalties || a.tieOrder - b.tieOrder,
  );
  let rank = 0;
  return ordered.map((row, index) => {
    const previous = ordered[index - 1];
    if (!previous || previous.points !== row.points || previous.penalties !== row.penalties)
      rank = index + 1;
    return row.rank === rank ? row : { ...row, rank };
  });
}

function revealCell(row: ResolverRow, result: ContestProblemInfo): ResolverRow {
  const previous = row.cells[result.problemSymbol];
  return {
    ...row,
    cells: { ...row.cells, [result.problemSymbol]: result },
    points: row.points + result.points - (previous?.points ?? 0),
    penalties: row.penalties + result.penalties - (previous?.penalties ?? 0),
  };
}

export function buildResolver(data: ResolverData) {
  const initial = rankRows(
    data.rows.map((row) => ({
      id: row.id,
      name: row.name,
      fullName: row.fullName,
      avatar: row.avatar,
      tieOrder: row.tieOrder,
      rank: 0,
      points: row.problems.reduce((total, cell) => total + cell.points, 0),
      penalties: row.problems.reduce((total, cell) => total + cell.penalties, 0),
      cells: Object.fromEntries(row.problems.map((cell) => [cell.problemSymbol, cell])),
    })),
  );
  const outstanding = new Map<number, Map<string, ContestProblemInfo>>();
  for (const { id, problem } of data.resolutions) {
    const cells = outstanding.get(id) ?? new Map<string, ContestProblemInfo>();
    cells.set(problem.problemSymbol, problem);
    outstanding.set(id, cells);
  }
  const steps: Reveal[] = [];
  const lastReveal = new Map<number, number>();
  const stableAfter = new Map<number, number>();
  let board = initial;
  while (outstanding.size) {
    let sourceIndex = board.length - 1;
    while (sourceIndex >= 0 && !outstanding.has(board[sourceIndex].id)) sourceIndex -= 1;
    if (sourceIndex < 0) break;
    const row = board[sourceIndex];
    const cells = outstanding.get(row.id)!;
    const symbol = data.problems.find((key) => cells.has(key));
    if (!symbol) break;
    const result = cells.get(symbol)!;
    cells.delete(symbol);
    if (!cells.size) outstanding.delete(row.id);
    const updated = revealCell(row, result);
    const previousRanks = new Map(board.map((entry) => [entry.id, entry.rank]));
    board = rankRows(board.map((entry) => (entry.id === row.id ? updated : entry)));
    const revealed = steps.length + 1;
    lastReveal.set(row.id, revealed);
    for (const entry of board) {
      if (entry.rank !== previousRanks.get(entry.id)) stableAfter.set(entry.id, revealed);
    }
    steps.push({
      id: row.id,
      symbol,
      result,
      fromRank: row.rank,
      sourceIndex,
      toRank: board.find((entry) => entry.id === row.id)!.rank,
      gained: updated.points - row.points,
    });
  }
  const scores = new Map(data.rows.map((row) => [row.id, row]));
  const complete =
    !outstanding.size &&
    board.every((row) => {
      const official = scores.get(row.id)!;
      return official.finalPoints === row.points && official.finalPenalties === row.penalties;
    });
  // Walk the table from the bottom. A competitor who rises is announced when
  // the sweep reaches their settled place, never at their temporary destination.
  const placements = board.flatMap((entry, index) =>
    lastReveal.has(entry.id) || entry.rank === 1 ? [{ id: entry.id, index }] : [],
  );
  const frames: ResolverFrame[] = [];
  steps.forEach((step, index) => {
    const revealed = index + 1;
    frames.push({ kind: 'reveal', revealed, id: step.id, anchorIndex: step.sourceIndex });
    const nextSource = steps[revealed]?.sourceIndex ?? -1;
    while (placements.length) {
      const entry = placements[placements.length - 1];
      const last = lastReveal.get(entry.id) ?? 0;
      if (
        entry.index <= nextSource ||
        Math.max(last, stableAfter.get(entry.id) ?? 0) > revealed ||
        (nextSource >= 0 && entry.id === step.id && step.toRank < step.fromRank)
      )
        break;
      placements.pop();
      frames.push({
        kind: 'place',
        revealed,
        id: entry.id,
        anchorIndex: entry.index,
        lastReveal: last,
      });
    }
  });
  return { initial, steps, frames, complete };
}

export function resolverBoardAt(initial: ResolverRow[], steps: Reveal[], cursor: number) {
  if (!cursor) return initial;
  const rows = new Map(initial.map((row) => [row.id, row]));
  for (const step of steps.slice(0, cursor)) {
    rows.set(step.id, revealCell(rows.get(step.id)!, step.result));
  }
  return rankRows([...rows.values()]);
}
