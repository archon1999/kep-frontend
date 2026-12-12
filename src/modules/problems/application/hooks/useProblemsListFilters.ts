import { useMemo } from 'react';
import { ProblemsListParams } from 'modules/problems/domain/contracts/problems.repository.ts';
import useRouteQueryState from 'shared/hooks/useRouteQueryState';
import {
  type ProblemsListQueryState,
  buildAdvisorFilterPatch,
  buildProblemsListFilter,
  buildProblemsListPatch,
  problemsListQueryDefaults,
} from '../problems-list-filters';
import { problemListSearch, problemsListSchema } from '../problems-list-route';

export const useProblemsListFilters = () => {
  const {
    state: routeState,
    setField: setRouteField,
    patchState: patchRouteState,
  } = useRouteQueryState<ProblemsListQueryState>({
    defaults: problemsListQueryDefaults,
    schema: problemsListSchema,
    historyByKey: {
      activeTab: 'push',
      page: 'push',
      pageSize: 'push',
    },
    pageResetKeys: [
      'search',
      'ordering',
      'topic',
      'tags',
      'groups',
      'character',
      'favorites',
      'category',
      'lang',
      'exclusive_lang',
      'competitive_langs_only',
      'difficulty',
      'status',
      'problem_rating_min',
      'problem_rating_max',
      'has_solution',
      'has_checker',
      'partial_solvable',
    ],
  });
  const filter = useMemo(() => buildProblemsListFilter(routeState), [routeState]);

  const handleFilterPatch = (patch: Partial<ProblemsListParams>) =>
    patchRouteState(buildProblemsListPatch(patch));
  const handleFilterChange = <K extends keyof ProblemsListParams>(
    key: K,
    value: ProblemsListParams[K],
  ) => handleFilterPatch({ [key]: value });
  return {
    filter,
    activeTab: routeState.activeTab,
    listSearch: problemListSearch(routeState, 'problem'),
    handleFilterChange,
    handleFilterPatch,
    handlePageChange: (page: number) => setRouteField('page', page),
    handleTabChange: (tab: string) => {
      if (tab === 'lastContest' || tab === 'attempts' || tab === 'mostViewed')
        setRouteField('activeTab', tab);
    },
    handleAdvisorApply: (patch: Partial<ProblemsListParams>) =>
      patchRouteState(buildAdvisorFilterPatch(patch), { resetPages: false }),
  };
};
