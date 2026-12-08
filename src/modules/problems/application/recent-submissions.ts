import { type AttemptListItem, Verdicts } from '../domain/entities/problem.entity.ts';

type AttemptAcceptance = Pick<AttemptListItem, 'id' | 'verdict' | 'user' | 'canView'>;

const recentAttempts = new Map<number, { expiresAt: number; announced: boolean }>();
const recentAttemptLimit = 32;
const recentAttemptTtl = 15 * 60_000;

function rememberAttempt(id: number, announced: boolean, now: number) {
  recentAttempts.delete(id);
  recentAttempts.set(id, { expiresAt: now + recentAttemptTtl, announced });

  if (recentAttempts.size > recentAttemptLimit) {
    const oldest = recentAttempts.keys().next().value;
    if (oldest !== undefined) recentAttempts.delete(oldest);
  }
}

export function rememberSubmittedAttempt(id: number | undefined) {
  if (id === undefined || !Number.isSafeInteger(id) || id <= 0) return;
  const now = Date.now();
  const recent = recentAttempts.get(id);
  if (recent?.announced && recent.expiresAt > now) return;
  rememberAttempt(id, false, now);
}

export function claimRecentAcceptance(
  attempt: AttemptAcceptance,
  username: string | undefined,
  previousVerdict?: number,
) {
  if (
    !username ||
    attempt.user.username !== username ||
    attempt.verdict !== Verdicts.Accepted ||
    attempt.canView === false
  ) {
    return false;
  }

  const id = attempt.id;
  const now = Date.now();
  const recent = recentAttempts.get(id);
  const isRecent = recent !== undefined && recent.expiresAt > now;

  const wasPending = previousVerdict === Verdicts.InQueue || previousVerdict === Verdicts.Running;
  if (isRecent ? recent.announced : !wasPending) return false;

  rememberAttempt(id, true, now);
  return true;
}
