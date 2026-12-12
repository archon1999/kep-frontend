import { type AttemptListItem, Verdicts } from '../domain/entities/problem.entity.ts';

type AttemptAcceptance = Pick<AttemptListItem, 'id' | 'verdict' | 'user' | 'canView'>;

type FeedbackEvent = { id: number; username: string; type: 'submitted' | 'finished' };

type AttemptStatus = 'pending' | 'finished' | 'accepted' | 'announced';
const recentAttempts = new Map<number, { username: string; expiresAt: number; status: AttemptStatus }>();
const listeners = new Set<(event: FeedbackEvent) => void>();
const recentAttemptLimit = 32;
const recentAttemptTtl = 15 * 60_000;
const verdictCheckDelays = [1_500, 2_500, 4_000, 8_000, 15_000, 20_000, 30_000, 40_000];

function getRecentAttempt(id: number, username: string) {
  const attempt = recentAttempts.get(id);
  if (attempt?.username === username && attempt.expiresAt > Date.now()) return attempt;
}

function rememberAttempt(id: number, username: string, status: AttemptStatus) {
  recentAttempts.delete(id);
  recentAttempts.set(id, { username, expiresAt: Date.now() + recentAttemptTtl, status });

  if (recentAttempts.size > recentAttemptLimit) {
    const oldest = recentAttempts.keys().next().value;
    if (oldest !== undefined) recentAttempts.delete(oldest);
  }
}

export function onPracticeVerdict(username: string, refresh: () => void) {
  const listener = (event: FeedbackEvent) => {
    if (event.type === 'finished' && event.username === username) refresh();
  };
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function rememberSubmittedAttempt(id: number | undefined, username: string | undefined) {
  if (!username || id === undefined || !Number.isSafeInteger(id) || id <= 0) return;
  if (getRecentAttempt(id, username)) return;
  rememberAttempt(id, username, 'pending');
  listeners.forEach((listener) => listener({ type: 'submitted', id, username }));
}

const isPending = (verdict?: number) => verdict === Verdicts.InQueue || verdict === Verdicts.Running;

export function reportAttemptVerdict(
  attempt: AttemptAcceptance,
  username: string | undefined,
  previousVerdict?: number,
) {
  if (
    !username ||
    attempt.user.username !== username ||
    attempt.verdict === undefined ||
    isPending(attempt.verdict) ||
    attempt.canView === false
  ) {
    return false;
  }

  const id = attempt.id;
  const recent = getRecentAttempt(id, username);
  if (
    recent?.status === 'accepted' ||
    recent?.status === 'announced' ||
    (recent?.status !== 'pending' && !isPending(previousVerdict))
  ) {
    return false;
  }

  const accepted = attempt.verdict === Verdicts.Accepted;
  rememberAttempt(id, username, accepted ? 'accepted' : 'finished');
  listeners.forEach((listener) => listener({ type: 'finished', id, username }));
  return accepted;
}

export function watchSubmissionFeedback(
  username: string,
  readAttempt: (id: number) => Promise<AttemptAcceptance>,
  onAccepted: (id: number) => void,
) {
  const checks = new Map<number, () => void>();

  function scheduleCheck(id: number) {
    let timer: ReturnType<typeof setTimeout>;
    const cancel = () => {
      clearTimeout(timer);
      checks.delete(id);
    };

    const check = async (index: number) => {
      if (getRecentAttempt(id, username)?.status !== 'pending') {
        cancel();
        return;
      }

      // The attempts table usually has the verdict first. Check the receipt directly if it doesn't.
      let attempt: AttemptAcceptance | undefined;
      try {
        attempt = await readAttempt(id);
      } catch {
        // A transient failure can be retried while the receipt is being watched.
      }
      if (checks.get(id) !== cancel) return;
      if (attempt?.id === id) reportAttemptVerdict(attempt, username);

      if (checks.get(id) !== cancel) return;
      const delay = verdictCheckDelays[index + 1];
      if (delay) timer = setTimeout(() => void check(index + 1), delay);
      else cancel();
    };

    checks.set(id, cancel);
    timer = setTimeout(() => void check(0), verdictCheckDelays[0]);
  }

  function announceIfReady(id: number) {
    const attempt = getRecentAttempt(id, username);
    if (attempt?.status !== 'accepted') return;
    attempt.status = 'announced';
    onAccepted(id);
  }

  const listener = (event: FeedbackEvent) => {
    if (event.username !== username) return;
    if (event.type === 'submitted') {
      scheduleCheck(event.id);
    } else {
      checks.get(event.id)?.();
      announceIfReady(event.id);
    }
  };

  listeners.add(listener);
  for (const [id, attempt] of recentAttempts) {
    if (attempt.username !== username || attempt.expiresAt <= Date.now()) continue;
    if (attempt.status === 'pending') scheduleCheck(id);
    else announceIfReady(id);
  }

  return () => {
    listeners.delete(listener);
    checks.forEach((cancel) => cancel());
  };
}
