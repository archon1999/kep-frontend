import { type ProblemStatistics, Verdicts } from '../entities/problem.entity.ts';

export function summarizeProblemActivity(
  stats: ProblemStatistics,
  solved: number,
  unsolved: number,
) {
  const verdicts = stats.attemptStatistics
    .filter((row) => row.value > 0)
    .sort((a, b) => b.value - a.value);
  const languages = stats.languageStatistics
    .filter((row) => row.value > 0)
    .sort((a, b) => b.value - a.value);
  const attempts = verdicts.reduce((n, row) => n + row.value, 0);
  const accepted = verdicts.find((row) => row.verdict === Verdicts.Accepted)?.value ?? 0;
  const languageTotal = languages.reduce((n, row) => n + row.value, 0);
  // The API returns cumulative percentages of solvers, skipping empty attempt buckets.
  const curve = stats.attemptsForSolveStatistics
    .filter((row) => row.attempts > 0)
    .sort((a, b) => a.attempts - b.attempts);
  return {
    verdicts,
    languages,
    attempts,
    accepted,
    languageTotal,
    participants: solved + unsolved,
    curve,
    first: curve.find((row) => row.attempts === 1)?.value ?? 0,
    median: curve.find((row) => row.value >= 50)?.attempts,
    p90: curve.find((row) => row.value >= 90)?.attempts,
  };
}
