import { useAuth } from 'app/providers/AuthProvider';
import { useProblemsRating } from 'modules/problems/application/queries';
import {
  type RatingMetric,
  type RatingPeriod,
  currentRatingRow,
  nextRatingOrder,
  rankPage,
  ratingOrderings,
  ratingPeriods,
  ratingSort,
} from 'modules/problems/domain/utils/problem-rating';
import useResolvedRoutePage from 'shared/hooks/useResolvedRoutePage';
import useRouteQueryState from 'shared/hooks/useRouteQueryState';
import { pageSizeParam } from 'shared/lib/pagination';
import { enumParam, numberParam } from 'shared/lib/queryParams';

export const useProblemsRatingPage = () => {
  const { currentUser } = useAuth();
  const { state, patchState, setField } = useRouteQueryState({
    defaults: { period: 'all' as RatingPeriod | 'all', ordering: '-rating', page: 1, pageSize: 10 },
    schema: {
      period: enumParam(['all', ...ratingPeriods]),
      ordering: enumParam(ratingOrderings),
      page: numberParam({ min: 1 }),
      pageSize: pageSizeParam(),
    },
    historyByKey: { page: 'push', period: 'push', pageSize: 'push' },
  });
  const { period, ordering, page, pageSize } = state;
  const username = currentUser?.username;
  // Keep the server's tie breakers for the default ranking and username lookups.
  const query = useProblemsRating(
    period === 'all'
      ? {
          ordering: ordering === '-rating' ? undefined : ordering,
          page,
          pageSize,
          pinCurrentUser: Boolean(username),
        }
      : null,
  );
  const { data, error, isLoading } = query;
  useResolvedRoutePage(period === 'all' && !error && !isLoading ? data?.page : undefined);
  const rows = data?.data ?? [];
  const me = currentRatingRow(rows, data?.pinnedRows, username);
  return {
    period,
    username,
    query,
    rows,
    me,
    pageSize,
    sort: ratingSort(ordering),
    changePeriod: (value: typeof period) => setField('period', value),
    changePage: (value: number) => setField('page', value),
    resize: (value: number) => patchState({ page: 1, pageSize: value }),
    sortBy: (metric: RatingMetric) =>
      patchState({ page: 1, ordering: nextRatingOrder(ordering, metric) }),
    showRank: (rank: number, overall = false) =>
      patchState(
        { page: rankPage(rank, pageSize), ...(overall && { ordering: '-rating' }) },
        { history: 'push' },
      ),
  };
};

export type RatingModel = ReturnType<typeof useProblemsRatingPage>;
