import { formatInteger } from 'shared/lib/numberFormat';

export const formatProfileCount = (label: string, count: number | undefined, language: string) =>
  count === undefined ? label : `${label} · ${formatInteger(count, language)}`;
