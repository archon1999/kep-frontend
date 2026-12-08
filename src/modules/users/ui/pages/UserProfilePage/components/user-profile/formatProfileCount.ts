import { formatInteger } from 'shared/lib/numberFormat';

export const formatProfileCount = (label: string, count: number | undefined, language: string) =>
  count === undefined || count === 0 ? label : `${label} · ${formatInteger(count, language)}`;
