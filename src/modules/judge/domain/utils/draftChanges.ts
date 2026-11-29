import type { Fields } from '../entities/judge.types';

export type DraftValues = Fields & { title: string };
export type FieldChoice = 'local' | 'latest';

function equal(first: unknown, second: unknown) {
  const canonical = (value: unknown) =>
    JSON.stringify(value, (_key, node: unknown) => {
      if (!node || typeof node !== 'object' || Array.isArray(node)) return node;
      return Object.fromEntries(Object.entries(node).sort(([a], [b]) => a.localeCompare(b)));
    });
  return first === second || canonical(first) === canonical(second);
}

export function reconcileDraft(
  base: DraftValues,
  local: DraftValues,
  latest: DraftValues,
  choices: Partial<Record<keyof DraftValues, FieldChoice>>,
) {
  const keys = new Set(Object.keys({ ...base, ...local, ...latest }) as (keyof DraftValues)[]);
  const merged = { ...latest };
  const overlaps: (keyof DraftValues)[] = [];
  for (const key of keys) {
    if (equal(local[key], base[key]) || equal(local[key], latest[key])) continue;
    if (!equal(latest[key], base[key])) {
      overlaps.push(key);
      if (choices[key] !== 'local') continue;
    }
    if (local[key] === undefined) delete merged[key];
    else Object.assign(merged, { [key]: local[key] });
  }
  return { merged, overlaps };
}
