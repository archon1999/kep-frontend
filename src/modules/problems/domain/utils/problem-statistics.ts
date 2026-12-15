import type {
  ProblemsStatisticsHeatmapEntry,
  ProblemsStatisticsTimeEntry,
} from '../entities/problem.entity.ts';

const dayMs = 86400000;
const midnight = (date: string) => Date.parse(date.slice(0, 10) + 'T00:00:00Z');
const isoDate = (timestamp: number) => new Date(timestamp).toISOString().slice(0, 10);

// Calendar dates belong to the judge's timezone. Treat them as day keys, never browser instants.
export function recentDays(series: number[], end: string) {
  const lastDay = midnight(end);
  if (!Number.isFinite(lastDay)) return [];
  return series.map((solved, i) => ({
    date: isoDate(lastDay - (series.length - 1 - i) * dayMs),
    solved,
  }));
}

export function calendarDays(
  entries: ProblemsStatisticsHeatmapEntry[],
  end: string,
  year?: number,
) {
  const last = year ? Date.UTC(year, 11, 31) : midnight(end);
  if (!Number.isFinite(last)) return [];
  const start = year ? Date.UTC(year, 0, 1) : last - 364 * dayMs;
  const counts = new Map(entries.map(({ date, solved }) => [date.slice(0, 10), solved]));
  return Array.from({ length: 1 + (last - start) / dayMs }, (_, index) => {
    const date = isoDate(start + index * dayMs);
    return { date, solved: counts.get(date) ?? 0 };
  });
}

export function summarizeDays(days: ProblemsStatisticsHeatmapEntry[]) {
  let total = 0;
  let active = 0;
  let current = 0;
  let longest = 0;
  let peak = 0;
  for (const { solved } of days) {
    total += solved;
    if (solved > 0) active++;
    current = solved > 0 ? current + 1 : 0;
    longest = Math.max(longest, current);
    peak = Math.max(peak, solved);
  }
  return { total, active, longest, peak };
}

export function calendarWeeks(days: ProblemsStatisticsHeatmapEntry[], parts: number) {
  if (!days.length) return [];
  const offset = (new Date(midnight(days[0].date)).getUTCDay() + 6) % 7;
  const weeks = Math.ceil((days.length + offset) / 7);
  const size = Math.ceil(weeks / parts);
  return Array.from({ length: parts }, (_, i) => {
    const start = i * size;
    const count = Math.min(size, weeks - start);
    return {
      weeks: count,
      cells: Array.from({ length: count * 7 }, (_, j) => days[start * 7 + j - offset] ?? null),
    };
  });
}

const bins = {
  weekday: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  month: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
  period: ['00:00-05:59', '06:00-08:59', '09:00-12:59', '13:00-18:59', '19:00-23:59'],
};

export type TimeGroup = keyof typeof bins;

export function orderedTimes(group: TimeGroup, entries: ProblemsStatisticsTimeEntry[]) {
  const counts = new Map(
    entries.map(({ label, solved }) => [label === 'Jun' ? 'June' : label, solved]),
  );
  return bins[group].map((label) => ({ label, solved: counts.get(label) ?? 0 }));
}
