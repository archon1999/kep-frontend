// User-entered website fields may contain a bare host. Only link public web protocols.
export const profileWebsite = (raw?: string) => {
  const text = raw?.trim();
  if (!text || /\s/.test(text)) return undefined;
  try {
    const url = new URL(/^[a-z][\w+.-]*:/i.test(text) ? text : 'https://' + text);
    if (
      !['http:', 'https:'].includes(url.protocol) ||
      !url.hostname.includes('.') ||
      url.username ||
      url.password
    )
      return undefined;
    return url.href;
  } catch {
    return undefined;
  }
};

export const newestFirst = <T extends { fromYear: number | null; toYear: number | null }>(
  items: T[],
) => {
  const end = (item: T) => item.toYear ?? (item.fromYear ? Infinity : 0);
  return [...items].sort((a, b) => end(b) - end(a) || (b.fromYear ?? 0) - (a.fromYear ?? 0));
};

export const percentage = (value: number, total = 100) =>
  Number.isFinite(value) && total > 0 ? Math.min(100, Math.max(0, (value * 100) / total)) : 0;

export const ratingValue = (raw?: string | number) => {
  if (raw == null || (typeof raw === 'string' && !raw.trim())) return undefined;
  const value = Number(raw);
  return Number.isFinite(value) ? value : undefined;
};

export const peakRating = (
  stored: string | number | undefined,
  current: number | undefined,
  history?: (number | undefined)[],
) => {
  const peak = ratingValue(stored);
  if (peak !== undefined || !history) return peak;
  return history.reduce<number | undefined>((best, value) => {
    const n = ratingValue(value);
    return n === undefined ? best : Math.max(best ?? n, n);
  }, current);
};
