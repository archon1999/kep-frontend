import { pageSizeParam } from '../../../shared/lib/pagination.ts';
import {
  type QueryParamConfig,
  booleanFlagParam,
  enumParam,
  numberArrayParam,
  numberParam,
  stringParam,
} from '../../../shared/lib/queryParams.ts';
import { type ProblemsListQueryState, problemsListQueryDefaults } from './problems-list-filters.ts';

type ListSchema = {
  [K in keyof ProblemsListQueryState]-?: QueryParamConfig<ProblemsListQueryState[K]>;
};

const criteria = {
  search: stringParam(),
  ordering: stringParam(),
  pageSize: pageSizeParam(),
  topic: numberParam({ min: 1 }),
  tags: numberArrayParam({ min: 1 }),
  groups: numberArrayParam({ min: 1 }),
  character: stringParam(),
  favorites: booleanFlagParam(),
  category: stringParam(),
  lang: stringParam(),
  exclusive_lang: stringParam(),
  competitive_langs_only: stringParam(),
  difficulty: stringParam(),
  status: numberParam(),
  problem_rating_min: stringParam(),
  problem_rating_max: stringParam(),
  has_solution: stringParam(),
  has_checker: stringParam(),
  partial_solvable: stringParam(),
};

const tab = enumParam(['lastContest', 'attempts', 'mostViewed'] as const);
const page = numberParam({ min: 1 });

export const problemsListSchema = {
  ...criteria,
  activeTab: { ...tab, param: 'tab' },
  page: { ...page, param: 'page' },
};

// The editor has its own tab and attempt pagination. Only carry catalogue fields across.
export const workspaceListSchema = {
  ...criteria,
  activeTab: { ...tab, param: 'listTab' },
  page: { ...page, param: 'list' },
};

export function problemListSearch(
  state: ProblemsListQueryState,
  destination: 'list' | 'problem',
  pageNumber = state.page,
) {
  const schema: ListSchema = destination === 'problem' ? workspaceListSchema : problemsListSchema;
  const params = new URLSearchParams();
  // An explicit list page distinguishes a catalogue visit from a direct problem link.
  if (destination === 'problem' || pageNumber > 1) {
    params.set(schema.page.param ?? 'page', String(pageNumber));
  }
  const append = <K extends keyof ProblemsListQueryState>(key: K) => {
    if (key === 'page' || state[key] === problemsListQueryDefaults[key]) return;
    const codec = schema[key] as QueryParamConfig<ProblemsListQueryState[K]>;
    const value = codec.serialize(state[key]);
    if (value) params.set(codec.param ?? key, value);
  };
  (Object.keys(schema) as Array<keyof ProblemsListQueryState>).forEach(append);
  return params.toString();
}
