import { type AttemptListItem, Verdicts } from '../entities/problem.entity.ts';

export function getFailedTestAction(
  attempt: AttemptListItem,
  viewer?: { username?: string; isSuperuser?: boolean } | null,
) {
  const { testCaseNumber: number, verdict, judgeSummary, testCaseKepcoinValue: price } = attempt;
  if (
    attempt.contestId ||
    attempt.contestProblemSymbol ||
    judgeSummary?.mode === 'grader' ||
    judgeSummary?.mode === 'ioi' ||
    verdict == null ||
    verdict <= Verdicts.Accepted ||
    verdict === Verdicts.FakeAccepted ||
    number == null ||
    number <= 1
  ) {
    return null;
  }

  if (attempt.canTestView) return { type: 'view', number } as const;
  const owner = viewer?.username && viewer.username === attempt.user.username;
  if ((owner || viewer?.isSuperuser) && price != null) {
    return { type: 'purchase', number, price } as const;
  }
  return null;
}
