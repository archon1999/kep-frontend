import type { Fields } from '../entities/judge.types';
import type { Lang } from '../enums/judge.enums';

export type DraftValues = Fields & { title: string };
export type FieldChoice = 'local' | 'latest';
type TextField = 'body' | 'input' | 'output';
type DraftPath = keyof DraftValues | `${TextField}.${Lang}`;
export type FieldChoices = Partial<Record<DraftPath, FieldChoice>>;

export function valueAt(draft: DraftValues, path: DraftPath) {
  const [field, language] = path.split('.') as [keyof DraftValues, Lang?];
  return language ? draft[field as TextField]?.[language] : draft[field];
}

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
  choices: FieldChoices,
) {
  const keys = new Set(Object.keys({ ...base, ...local, ...latest }) as (keyof DraftValues)[]);
  const merged = { ...latest };
  const overlaps: DraftPath[] = [];
  function takeLocal(path: DraftPath, original: unknown, mine: unknown, theirs: unknown) {
    if (equal(mine, original) || equal(mine, theirs)) return false;
    if (equal(theirs, original)) return true;
    overlaps.push(path);
    return choices[path] === 'local';
  }
  for (const key of keys) {
    if (key === 'body' || key === 'input' || key === 'output') {
      const translations = { ...latest[key] };
      for (const language of ['uz', 'ru', 'en'] as const) {
        const mine = local[key]?.[language];
        if (!takeLocal(`${key}.${language}`, base[key]?.[language], mine, latest[key]?.[language]))
          continue;
        if (mine === undefined) delete translations[language];
        else translations[language] = mine;
      }
      if (Object.keys(translations).length) merged[key] = translations;
      else delete merged[key];
      continue;
    }
    if (!takeLocal(key, base[key], local[key], latest[key])) continue;
    if (local[key] === undefined) delete merged[key];
    else Object.assign(merged, { [key]: local[key] });
  }
  return { merged, overlaps };
}
