import type { RecapSummary, YearRecap } from '../domain/entities/yearRecap.ts';

const opening = Date.parse('2026-12-30T00:00:00+05:00');
const closing = Date.parse('2027-01-08T00:00:00+05:00');

export const showRecapBanner = (now: number) => now >= opening && now < closing;
export const recapQuestion = (summary: RecapSummary) => {
  if (summary.tries && summary.tries > 1) return 'persistence';
  if (summary.solved === 1) return 'oneSolve';
  if (summary.firstTry) return 'firstTryQuestion';
  if (summary.solved) return 'yearQuestion';
  if (summary.contests) return 'contestQuestion';
  return summary.attempts ? 'attemptQuestion' : 'welcome';
};

export const shareFigures = ({ solved, activeDays, streak, contests }: YearRecap) => ({
  solved,
  activeDays,
  streak,
  contests,
});

export function elapsedTime(seconds: number, locale: string) {
  const units = [
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
    ['second', 1],
  ] as const;
  const parts: string[] = [];
  for (const [unit, scale] of units) {
    const value = Math.floor(seconds / scale);
    if (value)
      parts.push(
        new Intl.NumberFormat(locale, { style: 'unit', unit, unitDisplay: 'short' }).format(value),
      );
    seconds %= scale;
    if (parts.length === 2) break;
  }
  return parts.join(' ');
}
