import {
  type AttemptListItem,
  type ProblemDetail,
  type SimilarProblem,
  Verdicts,
} from '../entities/problem.entity.ts';

const order = ['sameLevel', 'nextLevel', 'challenge', 'easier', 'other'] as const;
type PracticeLevel = (typeof order)[number];

function level(base?: number, rating?: number): PracticeLevel {
  if (!base || !rating) return 'other';
  const delta = rating - base;
  if (delta < -100) return 'easier';
  if (delta <= 100) return 'sameLevel';
  if (delta < 500) return 'nextLevel';
  return 'challenge';
}

export function groupPractice(rating: number | undefined, problems: SimilarProblem[]) {
  const groups = new Map<PracticeLevel, SimilarProblem[]>();
  for (const problem of problems) {
    const key = level(rating, problem.problemRating);
    const group = groups.get(key);
    if (group) group.push(problem);
    else groups.set(key, [problem]);
  }
  // Preserve the curator's ordering within each level.
  return order.flatMap((key) => {
    const items = groups.get(key);
    return items ? [{ key, items }] : [];
  });
}

export function canShowFormatHint(attempt: AttemptListItem, username?: string) {
  return Boolean(
    username &&
    attempt.user?.username === username &&
    attempt.canView &&
    attempt.verdict === Verdicts.OutputFormatError &&
    attempt.problemId &&
    !attempt.contestId &&
    !attempt.contestProblemSymbol &&
    !attempt.teamName &&
    attempt.judgeSummary?.mode !== 'grader' &&
    attempt.judgeSummary?.mode !== 'ioi',
  );
}

type FormatProblem = Pick<ProblemDetail, 'id' | 'problemRating' | 'difficulty' | 'sampleTests'>;

export function publicFormatExample(problemId: number, problem?: FormatProblem) {
  if (!problem || problem.id !== problemId) return null;
  if (problem.problemRating !== 100 && problem.difficulty !== 1) return null;
  const output = problem.sampleTests[0]?.output?.replace(/\r?\n$/, '');
  if (!output || output.length > 60 || output !== output.trim() || /[\p{Cc}\p{Cf}]/u.test(output))
    return null;

  return { output, numeric: /^[-+]?\d+(?:\.\d+)?$/.test(output) };
}
