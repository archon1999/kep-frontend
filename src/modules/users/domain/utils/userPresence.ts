const minute = 60_000;
const day = 24 * 60 * minute;

export const getUserPresence = (lastSeenAt: string | undefined, now: number) => {
  const lastSeen = Date.parse(lastSeenAt ?? '');
  if (!Number.isFinite(lastSeen)) return undefined;

  const elapsed = now - lastSeen;
  if (elapsed < 5 * minute) return 'online';
  if (elapsed < 30 * minute) return 'recently';
  if (elapsed < day) return 'withinDay';
  if (elapsed < 30 * day) return 'withinMonth';
  return 'longAgo';
};
