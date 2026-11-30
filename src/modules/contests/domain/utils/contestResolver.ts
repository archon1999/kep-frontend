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
  destinationIndex: number;
  gained: number;
}

export interface ResolverFrame {
  kind: 'reveal' | 'place';
  revealed: number;
  id: number;
  anchorIndex: number;
}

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
  const settledAfter = new Map<number, number>();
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
    const previous = board;
    board = rankRows(previous.map((entry) => (entry.id === row.id ? updated : entry)));
    const revealed = steps.length + 1;
    settledAfter.set(row.id, revealed);
    board.forEach((entry, index) => {
      if (entry.id !== previous[index].id || entry.rank !== previous[index].rank) {
        settledAfter.set(entry.id, revealed);
      }
    });
    const destinationIndex = board.findIndex((entry) => entry.id === row.id);
    steps.push({
      id: row.id,
      symbol,
      result,
      fromRank: row.rank,
      sourceIndex,
      destinationIndex,
      toRank: board[destinationIndex].rank,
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
  const frames: ResolverFrame[] = [];
  let placeIndex = board.length - 1;
  // Include the frozen board itself: settled places can precede the first
  // pending problem, and a contest can finish without any pending problems.
  for (let revealed = 0; revealed <= steps.length; revealed++) {
    const step = steps[revealed - 1];
    if (step) {
      frames.push({ kind: 'reveal', revealed, id: step.id, anchorIndex: step.sourceIndex });
    }
    const nextSource = steps[revealed]?.sourceIndex ?? -1;
    while (placeIndex > nextSource) {
      const entry = board[placeIndex];
      const justClimbed = step?.id === entry.id && step.toRank < step.fromRank;
      if ((settledAfter.get(entry.id) ?? 0) > revealed || (nextSource >= 0 && justClimbed)) break;
      frames.push({ kind: 'place', revealed, id: entry.id, anchorIndex: placeIndex });
      placeIndex--;
    }
  }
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
