import type { ProblemsListParams } from '../domain/contracts/problems.repository';

const initialFilter: ProblemsListParams = {
  ordering: 'id',
  page: 1,
  pageSize: 20,
  tags: [],
  groups: [],
};

export type ProblemsListQueryState = {
  activeTab: 'lastContest' | 'attempts' | 'mostViewed';
  search: string;
  ordering: string;
  page: number;
  pageSize: number;
  tags: number[];
  topic?: number;
  groups: number[];
  character: string;
  favorites: boolean;
  category: string;
  lang: string;
  exclusive_lang: string;
  competitive_langs_only: string;
  difficulty: string;
  status?: number;
  problem_rating_min: string;
  problem_rating_max: string;
  has_solution: string;
  has_checker: string;
  partial_solvable: string;
};

export const problemsListQueryDefaults: ProblemsListQueryState = {
  activeTab: 'lastContest',
  search: '',
  ordering: initialFilter.ordering ?? 'id',
  page: initialFilter.page ?? 1,
  pageSize: initialFilter.pageSize ?? 20,
  tags: [],
  groups: [],
  character: '',
  favorites: false,
  category: '',
  topic: undefined,
  lang: '',
  exclusive_lang: '',
  competitive_langs_only: '',
  difficulty: '',
  status: undefined,
  problem_rating_min: '',
  problem_rating_max: '',
  has_solution: '',
  has_checker: '',
  partial_solvable: '',
};

// The personal shortcut belongs on the catalogue landing page, outside filtered results.
export function canOfferResume(filter: ProblemsListParams) {
  const { page = 1, pageSize, ordering, ...criteria } = filter;
  return (
    page === 1 &&
    !Object.values(criteria).some((value) =>
      Array.isArray(value)
        ? value.length > 0
        : value !== undefined && value !== '' && value !== false,
    )
  );
}

const problemReference = (text: string) => {
  const value = text.trim();
  const reference = value.match(/^[#№]\s*(\d+)$/);
  const link = value.match(
    /^(?:(?:https?:\/\/)?(?:www\.)?kep\.uz)?\/problems\/(\d+)\/?(?:[?#].*)?$/i,
  );
  return (reference ?? link)?.[1].replace(/^0+(?=\d)/, '');
};

export function problemSearchPatch(value: string): Partial<ProblemsListParams> {
  const id = problemReference(value);
  return id ? { search: id, ordering: 'relevance' } : { search: value };
}

export const buildProblemsListFilter = (state: ProblemsListQueryState): ProblemsListParams => ({
  ordering:
    state.ordering === 'relevance' && !state.search.trim()
      ? initialFilter.ordering
      : state.ordering || initialFilter.ordering,
  page: state.page,
  pageSize: state.pageSize,
  tags: state.tags,
  topic: state.topic,
  groups: state.groups,
  character: state.character || undefined,
  search: problemReference(state.search) ?? (state.search || undefined),
  favorites: state.favorites || undefined,
  category: state.category || undefined,
  lang: state.lang || undefined,
  exclusive_lang: state.exclusive_lang || undefined,
  competitive_langs_only: state.competitive_langs_only || undefined,
  difficulty: state.difficulty || undefined,
  status: state.status,
  problem_rating_min: state.problem_rating_min || undefined,
  problem_rating_max: state.problem_rating_max || undefined,
  has_solution: state.has_solution || undefined,
  has_checker: state.has_checker || undefined,
  partial_solvable: state.partial_solvable || undefined,
});

const normalizeProblemsListValue = <K extends keyof ProblemsListParams>(
  key: K,
  value: ProblemsListParams[K],
): ProblemsListQueryState[keyof ProblemsListQueryState] => {
  if (key === 'tags') {
    return Array.isArray(value) ? [...value] : [];
  }

  if (key === 'groups') {
    return Array.isArray(value) ? [...value] : [];
  }

  if (key === 'favorites') {
    return Boolean(value);
  }

  if (key === 'status' || key === 'topic') {
    return typeof value === 'number' ? value : undefined;
  }

  if (
    key === 'search' ||
    key === 'character' ||
    key === 'ordering' ||
    key === 'category' ||
    key === 'lang' ||
    key === 'exclusive_lang' ||
    key === 'competitive_langs_only' ||
    key === 'difficulty' ||
    key === 'problem_rating_min' ||
    key === 'problem_rating_max' ||
    key === 'has_solution' ||
    key === 'has_checker' ||
    key === 'partial_solvable'
  ) {
    return value == null ? '' : String(value);
  }

  return value as ProblemsListQueryState[keyof ProblemsListQueryState];
};

export const clearedProblemsListFilters: Partial<ProblemsListParams> = {
  character: undefined,
  lang: undefined,
  exclusive_lang: undefined,
  competitive_langs_only: undefined,
  favorites: undefined,
  groups: [],
  category: undefined,
  topic: undefined,
  tags: [],
  difficulty: undefined,
  status: undefined,
  problem_rating_min: undefined,
  problem_rating_max: undefined,
  has_solution: undefined,
  has_checker: undefined,
  partial_solvable: undefined,
};

const advisorManagedFilterKeys = [
  'character',
  'category',
  'topic',
  'tags',
  'groups',
  'lang',
  'exclusive_lang',
  'competitive_langs_only',
  'difficulty',
  'status',
  'ordering',
  'problem_rating_min',
  'problem_rating_max',
  'has_solution',
  'has_checker',
  'partial_solvable',
] as const;

export const characterCountFilters = (filters: ProblemsListParams): ProblemsListParams => {
  const { character, page, pageSize, ordering, ...criteria } = filters;
  return criteria;
};

export const buildProblemsListPatch = (
  patch: Partial<ProblemsListParams>,
): Partial<ProblemsListQueryState> => {
  const next: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(patch)) {
    next[key] = normalizeProblemsListValue(key as keyof ProblemsListParams, value);
  }
  return next as Partial<ProblemsListQueryState>;
};

export const buildAdvisorFilterPatch = (
  patch: Partial<ProblemsListParams>,
): Partial<ProblemsListQueryState> => {
  const defaults = Object.fromEntries(
    advisorManagedFilterKeys.map((key) => [key, problemsListQueryDefaults[key]]),
  );
  return {
    ...defaults,
    ...buildProblemsListPatch(patch),
    page: 1,
    tags: patch.tags ?? [],
    groups: patch.groups ?? [],
  };
};

export const buildAdvisorListState = (
  currentFilters: Partial<ProblemsListParams>,
  patch: Partial<ProblemsListParams>,
  activeTab: ProblemsListQueryState['activeTab'] = problemsListQueryDefaults.activeTab,
): ProblemsListQueryState => ({
  ...problemsListQueryDefaults,
  ...buildProblemsListPatch(currentFilters),
  ...buildAdvisorFilterPatch(patch),
  activeTab,
});

export const buildAdvisorPreviewParams = (
  currentFilters: Partial<ProblemsListParams>,
  patch: Partial<ProblemsListParams>,
): ProblemsListParams =>
  buildProblemsListFilter({ ...buildAdvisorListState(currentFilters, patch), pageSize: 3 });
