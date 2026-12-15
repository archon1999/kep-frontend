import { type DifficultyKey, difficultyOptions } from '../../config/difficulty.ts';
import type { ProblemsRatingRow } from '../entities/problem.entity.ts';

export const ratingPeriods = ['today', 'week', 'month'] as const;
export type RatingPeriod = (typeof ratingPeriods)[number];
export const historyPeriods = {
  today: { type: 1, key: 'daily', pageKey: 'dailyPage' },
  week: { type: 2, key: 'weekly', pageKey: 'weeklyPage' },
  month: { type: 3, key: 'monthly', pageKey: 'monthlyPage' },
} as const;

export type RatingMetric = 'rating' | 'solved' | DifficultyKey;
export const ratingMetrics: RatingMetric[] = [
  'rating',
  'solved',
  ...difficultyOptions.map((d) => d.key),
];
export const ratingOrderings = ratingMetrics.flatMap((key) => [key, '-' + key]);

export const ratingSort = (ordering: string) => {
  const value = ratingOrderings.includes(ordering) ? ordering : '-rating';
  return {
    metric: value.replace(/^-/, '') as RatingMetric,
    descending: value.startsWith('-'),
  };
};

export const nextRatingOrder = (ordering: string, metric: RatingMetric) =>
  ordering === '-' + metric ? metric : '-' + metric;

export const rankPage = (rank: number, pageSize: number) => Math.max(1, Math.ceil(rank / pageSize));

export function currentRatingRow(
  rows: ProblemsRatingRow[],
  pinned: ProblemsRatingRow[] | undefined,
  username?: string,
) {
  if (!username) return;
  const matches = (row: ProblemsRatingRow) => row.user.username === username;
  return rows.find(matches) ?? pinned?.find(matches);
}

export function historyPeriodFromSearch(search: URLSearchParams): RatingPeriod {
  const value = search.get('period');
  return (
    ratingPeriods.find((period) => period === value) ??
    ratingPeriods.find((period) => search.has(historyPeriods[period].pageKey)) ??
    'today'
  );
}

// The history job writes the UTC date of the next period's start.
export function closedRatingPeriod(boundary: string, period: RatingPeriod) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(boundary)) return null;
  const end = new Date(boundary + 'T00:00:00Z');
  if (!Number.isFinite(end.getTime()) || end.toISOString().slice(0, 10) !== boundary) return null;
  end.setUTCDate(end.getUTCDate() - 1);
  const start = new Date(end);
  if (period === 'week') start.setUTCDate(start.getUTCDate() - 6);
  if (period === 'month') start.setUTCDate(1);
  return { start, end };
}
