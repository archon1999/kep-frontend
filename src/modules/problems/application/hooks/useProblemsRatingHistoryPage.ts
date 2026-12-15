import { useSearchParams } from 'react-router';
import { useAuth } from 'app/providers/AuthProvider';
import { useProblemsRatingHistory } from 'modules/problems/application/queries';
import {
  type RatingPeriod,
  historyPeriodFromSearch,
  historyPeriods,
  ratingPeriods,
} from 'modules/problems/domain/utils/problem-rating';
import useResolvedRoutePage from 'shared/hooks/useResolvedRoutePage';
import useRouteQueryState from 'shared/hooks/useRouteQueryState';
import { enumParam, numberParam } from 'shared/lib/queryParams';

export const useProblemsRatingHistoryPage = () => {
  const { currentUser } = useAuth();
  const [search] = useSearchParams();
  const period = historyPeriodFromSearch(search);
  const { state, patchState, setField } = useRouteQueryState({
    defaults: {
      period: '' as RatingPeriod | '',
      dailyPage: 1,
      weeklyPage: 1,
      monthlyPage: 1,
      ordering: '' as '' | '-result',
    },
    schema: {
      period: enumParam(['', ...ratingPeriods]),
      dailyPage: numberParam({ min: 1 }),
      weeklyPage: numberParam({ min: 1 }),
      monthlyPage: numberParam({ min: 1 }),
      ordering: enumParam(['', '-result']),
    },
    historyByKey: {
      period: 'push',
      dailyPage: 'push',
      weeklyPage: 'push',
      monthlyPage: 'push',
      ordering: 'push',
    },
  });
  const { type, pageKey } = historyPeriods[period];
  const history = useProblemsRatingHistory({
    type,
    page: state[pageKey],
    pageSize: 10,
    ordering: state.ordering || undefined,
  });
  const record = useProblemsRatingHistory({ type, ordering: '-result', page: 1, pageSize: 1 });
  useResolvedRoutePage(
    history.isLoading || history.error ? undefined : history.data?.page,
    pageKey,
  );
  return {
    username: currentUser?.username,
    history,
    record,
    pageKey,
    period,
    byResult: Boolean(state.ordering),
    changePage: (page: number) => patchState({ period, [pageKey]: page }),
    changePeriod: (next: RatingPeriod) => setField('period', next),
    changeSort: (byResult: boolean) =>
      patchState({
        period,
        ordering: byResult ? '-result' : '',
        dailyPage: 1,
        weeklyPage: 1,
        monthlyPage: 1,
      }),
  };
};
