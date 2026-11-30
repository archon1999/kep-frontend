import { useAuth } from 'app/providers/AuthProvider';
import { ApiContestsListParams } from 'shared/api/orval/generated/endpoints/index.schemas';
import { getErrorStatus } from 'shared/lib/detailRouteNotFound';
import useSWR, { SWRConfiguration } from 'swr';
import { contestsRepository } from '../data-access';
import {
  ContestContestantsParams,
  ContestRegistrantsParams,
  ContestStandingsParams,
  ContestsRatingParams,
  PageResult,
} from '../domain/contracts/contests.repository';
import { ContestDetail } from '../domain/entities/contest-detail.entity';
import { ContestProblemEntity } from '../domain/entities/contest-problem.entity';
import { ContestQuestion } from '../domain/entities/contest-question.entity';
import { ContestRatingRow } from '../domain/entities/contest-rating.entity';
import { ContestRegistrant } from '../domain/entities/contest-registrant.entity';
import {
  ContestStatistics,
  ContestStatisticsGeneral,
} from '../domain/entities/contest-statistics.entity';
import {
  ContestRatingChange,
  ContestUserStatistics,
} from '../domain/entities/contest-user-statistics.entity';
import {
  ContestCategoryEntity,
  ContestListItem,
  ContestTopContestant,
} from '../domain/entities/contest.entity';
import {
  ContestFilter,
  ContestantEntity,
  ContestantTimeline,
} from '../domain/entities/contestant.entity';

export const useContestResolver = (contestId: number) => {
  const { currentUser } = useAuth();
  return useSWR(
    currentUser?.isSuperuser ? ['contest-resolver', contestId, currentUser.username] : null,
    () => contestsRepository.resolver(contestId),
    { revalidateOnFocus: false, revalidateOnReconnect: false },
  );
};

export const useContestReplay = (contestId?: number | string) =>
  useSWR(
    contestId ? ['contest-replay', contestId] : null,
    () => contestsRepository.replay(contestId!),
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
    },
  );

const listKey = (params?: ApiContestsListParams) => [
  'contests-list',
  params?.page,
  params?.pageSize,
  params?.title,
  params?.category,
  params?.type,
  params?.status,
  params?.is_participated,
  params?.is_registered,
  params?.is_rated,
];

export const useContestsList = (params?: ApiContestsListParams | null) =>
  useSWR<PageResult<ContestListItem>>(params === null ? null : listKey(params), () =>
    contestsRepository.list(params ?? undefined),
  );

export const useContestCategories = () =>
  useSWR<ContestCategoryEntity[]>('contests-categories', () => contestsRepository.categories());

export const useContestsRating = (params?: ContestsRatingParams) =>
  useSWR<PageResult<ContestRatingRow>>(
    ['contests-rating', params?.page, params?.pageSize, params?.ordering, params?.pinCurrentUser],
    () => contestsRepository.rating(params),
  );

export const useContestUserStatistics = (username?: string) => {
  const { currentUser, isAuthLoading, sessionExpired } = useAuth();
  const viewer = sessionExpired ? undefined : currentUser?.username;
  return useSWR<ContestUserStatistics | null>(
    username && !isAuthLoading ? ['contest-user-statistics', username, viewer] : null,
    () => contestsRepository.userStatistics(username!),
  );
};

export const useContestRatingChanges = (username?: string) =>
  useSWR<ContestRatingChange[]>(username ? ['contest-rating-changes', username] : null, () =>
    contestsRepository.ratingChanges(username!),
  );

export const useContestTopContestants = (contestId?: number | string, enabled = true) =>
  useSWR<ContestTopContestant[]>(contestId && enabled ? ['contest-top3', contestId] : null, () =>
    contestsRepository.top3Contestants(contestId!),
  );

export const isTransientContestError = (error: unknown) => {
  if (!error) return false;
  const status = getErrorStatus(error);
  return status === undefined || status === 408 || status === 429 || status >= 500;
};

const contestReadRetry = {
  shouldRetryOnError: isTransientContestError,
  errorRetryCount: 2,
  errorRetryInterval: 1_500,
};

export const useContest = (contestId?: number | string, options?: SWRConfiguration) => {
  const { currentUser, isAuthLoading, sessionExpired } = useAuth();
  const username = sessionExpired ? undefined : currentUser?.username;
  const contest = useSWR<ContestDetail>(
    contestId && !isAuthLoading ? ['contest', contestId, username] : null,
    () => contestsRepository.getById(contestId!),
    {
      ...contestReadRetry,
      ...options,
    },
  );
  return { ...contest, isLoading: contest.isLoading || Boolean(contestId && isAuthLoading) };
};

export const useContestProblems = (
  contestId?: number | string,
  options?: SWRConfiguration,
  enabled = true,
) => {
  const { currentUser } = useAuth();
  return useSWR<ContestProblemEntity[]>(
    contestId && enabled ? ['contest-problems', contestId, currentUser?.username] : null,
    () => contestsRepository.getProblems(contestId!),
    options,
  );
};

export const useContestProblem = (contestId?: number | string, symbol?: string) => {
  const { currentUser } = useAuth();
  return useSWR<ContestProblemEntity>(
    contestId && symbol ? ['contest-problem', contestId, symbol, currentUser?.username] : null,
    () => contestsRepository.getProblem(contestId!, symbol!),
  );
};

export const useContestContestant = (contestId?: number | string, options?: SWRConfiguration) => {
  const { currentUser } = useAuth();
  return useSWR<ContestantEntity | null>(
    contestId ? ['contest-contestant', contestId, currentUser?.username] : null,
    () => contestsRepository.getContestant(contestId!),
    options,
  );
};

export const useContestFilters = (contestId?: number | string) =>
  useSWR<ContestFilter[]>(contestId ? ['contest-filters', contestId] : null, () =>
    contestsRepository.filters(contestId!),
  );

export const useContestStandings = (
  contestId?: number | string,
  params?: ContestStandingsParams,
  refreshInterval?: number,
  canModerate = false,
) => {
  const { currentUser } = useAuth();
  return useSWR<PageResult<ContestantEntity>>(
    contestId
      ? [
          'contest-standings',
          contestId,
          params?.page,
          params?.pageSize,
          params?.filter,
          params?.following,
          params?.official,
          params?.search,
          params?.participant,
          params?.pinCurrentUser,
          canModerate,
          currentUser?.username,
        ]
      : null,
    () => contestsRepository.standings(contestId!, params),
    { ...contestReadRetry, refreshInterval },
  );
};

export const useContestFinalists = (contestId?: number | string) =>
  useSWR<ContestantEntity[]>(contestId ? ['contest-finalists', contestId] : null, () =>
    contestsRepository.finalists(contestId!),
  );

export const useContestContestantTimeline = (
  contestId?: number | string,
  contestantId?: number | string,
  enabled = true,
) =>
  useSWR<ContestantTimeline>(
    contestId && contestantId && enabled
      ? ['contest-contestant-timeline', contestId, contestantId]
      : null,
    () => contestsRepository.contestantTimeline(contestId!, contestantId!),
  );

export const useContestRegistrants = (
  contestId?: number | string,
  params?: ContestRegistrantsParams,
) =>
  useSWR<PageResult<ContestRegistrant>>(
    contestId
      ? ['contest-registrants', contestId, params?.page, params?.pageSize, params?.ordering]
      : null,
    () => contestsRepository.registrants(contestId!, params),
  );

export const useContestQuestions = (contestId?: number | string) =>
  useSWR<ContestQuestion[]>(contestId ? ['contest-questions', contestId] : null, () =>
    contestsRepository.questions(contestId!),
  );

export const useContestStatistics = (contestId?: number | string) =>
  useSWR<ContestStatistics>(contestId ? ['contest-statistics', contestId] : null, () =>
    contestsRepository.statistics(contestId!),
  );

export const useContestStatisticsSummary = (contestId?: number | string) =>
  useSWR<ContestStatisticsGeneral>(
    contestId ? ['contest-statistics-summary', contestId] : null,
    () => contestsRepository.statisticsSummary(contestId!),
  );

export const useContestContestants = (
  contestId?: number | string,
  params?: ContestContestantsParams,
) =>
  useSWR<ContestantEntity[]>(
    contestId ? ['contest-contestants', contestId, params?.ordering] : null,
    () => contestsRepository.contestants(contestId!, params),
  );
