const recentAttempts = new Map<number, { expiresAt: number; celebrated: boolean }>();
const recentAttemptLimit = 32;
const recentAttemptTtl = 15 * 60_000;

function rememberAttempt(id: number, celebrated: boolean, now: number) {
  recentAttempts.delete(id);
  recentAttempts.set(id, { expiresAt: now + recentAttemptTtl, celebrated });

  if (recentAttempts.size > recentAttemptLimit) {
    const oldest = recentAttempts.keys().next().value;
    if (oldest !== undefined) recentAttempts.delete(oldest);
  }
}

export function rememberSubmittedAttempt(id: number | undefined) {
  if (id === undefined || !Number.isSafeInteger(id) || id <= 0) return;
  rememberAttempt(id, false, Date.now());
}

export function claimRecentAcceptance(id: number, wasPending: boolean) {
  const now = Date.now();
  const recent = recentAttempts.get(id);
  const isRecent = recent !== undefined && recent.expiresAt > now;

  if (isRecent ? recent.celebrated : !wasPending) return false;

  rememberAttempt(id, true, now);
  return true;
}
