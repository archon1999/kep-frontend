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
  gained: number;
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
  let board = initial;
  while (outstanding.size) {
    const row = [...board].reverse().find((entry) => outstanding.has(entry.id));
    if (!row) break;
    const cells = outstanding.get(row.id)!;
    const symbol = data.problems.find((key) => cells.has(key));
    if (!symbol) break;
    const result = cells.get(symbol)!;
    cells.delete(symbol);
    if (!cells.size) outstanding.delete(row.id);
    const updated = revealCell(row, result);
    board = rankRows(board.map((entry) => (entry.id === row.id ? updated : entry)));
    steps.push({
      id: row.id,
      symbol,
      result,
      fromRank: row.rank,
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
  return { initial, steps, complete };
}

export function resolverBoardAt(initial: ResolverRow[], steps: Reveal[], cursor: number) {
  if (!cursor) return initial;
  const rows = new Map(initial.map((row) => [row.id, row]));
  for (const step of steps.slice(0, cursor)) {
    rows.set(step.id, revealCell(rows.get(step.id)!, step.result));
  }
  return rankRows([...rows.values()]);
}
