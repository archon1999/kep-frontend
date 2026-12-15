import { useTranslation } from 'react-i18next';
import { useAuth } from 'app/providers/AuthProvider';
import { wsService } from 'shared/services/websocket';
import useSWR, { useSWRConfig } from 'swr';
import { problemsRepository } from '../data-access';
import { mapJudgeSummary } from '../data-access/mappers/problems.mapper';
import type { ProblemsRepository } from '../domain/contracts/problems.repository';
import {
  AttemptsListParams,
  ContestantAttemptsParams,
  ProblemSolversParams,
  ProblemsListParams,
  ProblemsRatingHistoryParams,
  ProblemsRatingParams,
  ProblemsStatisticsParams,
} from '../domain/contracts/problems.repository.ts';
import type { AttemptListItem } from '../domain/entities/problem.entity';
import { characterCountFilters } from './problems-list-filters';

const useProblemsListKey = () => {
  const { currentUser } = useAuth();
  const { i18n } = useTranslation();
  return (params: ProblemsListParams) =>
    ['problems-list', currentUser?.username, i18n.language, params] as const;
};

export const useProblemsList = (
  params: ProblemsListParams | null,
  options?: { keepPreviousData?: boolean; revalidateIfStale?: boolean },
) => {
  const key = useProblemsListKey();
  return useSWR(
    params ? key(params) : null,
    () => problemsRepository.list(params!),
    options,
  );
};

export const useLoadProblemsPage = () => {
  const key = useProblemsListKey();
  const { mutate } = useSWRConfig();
  return async (params: ProblemsListParams) => {
    const pageKey = key(params);
    const page = await problemsRepository.list(params);
    await mutate(pageKey, page, { revalidate: false });
    return page;
  };
};

export const useProblemLanguages = () =>
  useSWR(['problems-languages'], () => problemsRepository.listLanguages());

export const useProblemCategories = () =>
  useSWR(['problems-categories'], () => problemsRepository.listCategories());

export const useProblemCharacters = (filters: ProblemsListParams, enabled: boolean) => {
  const { currentUser } = useAuth();
  const { i18n } = useTranslation();
  const criteria = characterCountFilters(filters);
  return useSWR(
    enabled ? ['problem-characters', currentUser?.username, i18n.language, criteria] : null,
    () => problemsRepository.listCharacters(criteria),
    { revalidateOnFocus: false, keepPreviousData: false, dedupingInterval: 30_000 },
  );
};

export const useProblemGroups = () =>
  useSWR(['problems-groups'], () => problemsRepository.listGroups());

export const useStudyPlanKeys = (id?: number) => {
  const { currentUser } = useAuth();
  const { i18n } = useTranslation();
  const scope = [currentUser?.username ?? null, i18n.resolvedLanguage ?? i18n.language] as const;
  return {
    list: ['study-plans', ...scope] as const,
    detail: id ? (['study-plan', id, ...scope] as const) : null,
  };
};

export const useStudyPlans = () => {
  const keys = useStudyPlanKeys();
  return useSWR(keys.list, () => problemsRepository.listStudyPlans(), { revalidateOnFocus: false });
};

export const useStudyPlan = (id?: number) => {
  const keys = useStudyPlanKeys(id);
  return useSWR(keys.detail, ([, studyPlanId]) => problemsRepository.getStudyPlan(studyPlanId), {
    revalidateOnFocus: false,
  });
};

export const useMostViewedProblems = () =>
  useSWR(['problems-most-viewed'], () => problemsRepository.listMostViewed());

export const useLastContestProblems = () =>
  useSWR(['problems-last-contest'], () => problemsRepository.getLastContest());

export const useUserProblemsAttempts = (username?: string, pageSize = 10) =>
  useSWR(username ? ['problems-user-attempts', username, pageSize] : null, () =>
    problemsRepository.listUserAttempts(username!, pageSize),
  );

export const useUserProblemsRating = (username?: string) =>
  useSWR(username ? ['problems-user-rating', username] : null, () =>
    problemsRepository.getUserRating(username!),
  );

export const useProblemsRating = (params: ProblemsRatingParams | null) => {
  const { currentUser } = useAuth();
  return useSWR(
    params ? ['problems-rating', params, currentUser?.username] : null,
    () => problemsRepository.listRating(params!),
    { revalidateOnFocus: false },
  );
};

export const useProblemsPeriodRating = (period: 'today' | 'week' | 'month') =>
  useSWR(['problems-period-rating', period], () => problemsRepository.listPeriodRating(period));

export const useProblemsRatingHistory = (params: ProblemsRatingHistoryParams) =>
  useSWR(['problems-rating-history', params], () => problemsRepository.listRatingHistory(params), {
    revalidateOnFocus: false,
  });

export const useAttemptsList = (params: AttemptsListParams) =>
  useSWR(['problems-attempts', params], () => problemsRepository.listAttempts(params), {
    keepPreviousData: true,
    revalidateOnFocus: false,
  });

export const useProblemAttempts = (params: AttemptsListParams | null) => {
  const { currentUser } = useAuth();
  const { i18n } = useTranslation();
  return useSWR(
    params ? ['problem-attempts', params, currentUser?.username ?? null, i18n.language] : null,
    () => problemsRepository.listAttempts(params!),
    { dedupingInterval: 0, revalidateOnFocus: false },
  );
};

export const useContestantAttempts = (params: ContestantAttemptsParams, viewer: string) =>
  useSWR(
    ['contestant-attempts', viewer, params],
    () => problemsRepository.listContestantAttempts(params),
    { keepPreviousData: true, revalidateOnFocus: false },
  );

export const useAttemptVerdicts = () => {
  const { i18n } = useTranslation();
  return useSWR(['attempts-verdicts', i18n.language], () => problemsRepository.listVerdicts());
};

export const useProblemDetail = (problemId?: number) => {
  const { currentUser } = useAuth();
  const { i18n } = useTranslation();
  return useSWR(
    problemId ? ['problem-detail', problemId, currentUser?.username ?? null, i18n.language] : null,
    () => problemsRepository.getProblem(problemId!),
    { keepPreviousData: false },
  );
};

export const useProblemStatistics = (problemId?: number) => {
  const { i18n } = useTranslation();
  return useSWR(problemId ? ['problem-statistics', problemId, i18n.language] : null, () =>
    problemsRepository.getProblemStatistics(problemId!),
  );
};

export const useProblemSolvers = (problemId?: number, params?: ProblemSolversParams) =>
  useSWR(
    problemId ? ['problem-solvers', problemId, params] : null,
    () => problemsRepository.listProblemSolvers(problemId!, params),
    { revalidateOnFocus: false },
  );

export const useProblemsUserStatistics = (username?: string, params?: ProblemsStatisticsParams) => {
  const { i18n } = useTranslation();
  return useSWR(
    username ? ['problems-user-statistics', username, i18n.language, params] : null,
    () => problemsRepository.getUserStatistics(username!, params),
    { revalidateOnFocus: false },
  );
};

export const useProblemsUserStatisticsActivity = (username?: string, days?: number) =>
  useSWR(
    username ? ['problems-user-statistics-activity', username, days] : null,
    () => problemsRepository.getUserStatisticsActivity(username!, { days }),
    { revalidateOnFocus: false },
  );

export const useProblemsUserStatisticsHeatmap = (username?: string, year?: number) =>
  useSWR(
    username ? ['problems-user-statistics-heatmap', username, year ?? 'recent'] : null,
    () => problemsRepository.getUserStatisticsHeatmap(username!, { year }),
    { revalidateOnFocus: false },
  );

export const useProblemSolution = (problemId?: number, enabled = false) => {
  const { currentUser } = useAuth();
  const { i18n } = useTranslation();
  return useSWR(
    problemId && enabled && currentUser
      ? ['problem-solution', problemId, currentUser.username, i18n.language]
      : null,
    () => problemsRepository.getProblemSolution(problemId!),
    { keepPreviousData: false, shouldRetryOnError: false, revalidateOnFocus: false },
  );
};

export const useProblemTags = (enabled = false) =>
  useSWR(enabled ? ['problem-tags'] : null, () => problemsRepository.listTags());

export const useProblemTopics = (enabled = false) =>
  useSWR(enabled ? ['problem-topics'] : null, () => problemsRepository.listTopics());

export const getPreviousProblemId = (...args: Parameters<ProblemsRepository['getProblemPrev']>) =>
  problemsRepository.getProblemPrev(...args);

export const getNextProblemId = (...args: Parameters<ProblemsRepository['getProblemNext']>) =>
  problemsRepository.getProblemNext(...args);

export const getAttemptDetails = (...args: Parameters<ProblemsRepository['getAttempt']>) =>
  problemsRepository.getAttempt(...args);

type AttemptUpdate = Pick<
  AttemptListItem,
  | 'id'
  | 'verdict'
  | 'verdictTitle'
  | 'testCaseNumber'
  | 'time'
  | 'memory'
  | 'balls'
  | 'judgeSummary'
  | 'canViewProtocol'
>;

export const subscribeToAttemptUpdates = (receive: (update: AttemptUpdate) => void) =>
  wsService.on<Omit<AttemptUpdate, 'judgeSummary'> & { judgeSummary?: unknown }>(
    'attempt-update',
    (event) => receive({ ...event, judgeSummary: mapJudgeSummary(event.judgeSummary) }),
  );

export const useProblemSuggestions = (search: string) =>
  useSWR(['attempts-problem-options', search], async () => {
    const result = await problemsRepository.list({
      search: search.trim() || undefined,
      page: 1,
      pageSize: 10,
      ordering: 'id',
    });
    return result.data.map(({ id, title }) => ({ id, title }));
  });

export const useDuelWorkspaceAttempts = (params: AttemptsListParams | null) =>
  useSWR(
    params ? ['duel-workspace-attempts', params] : null,
    () => problemsRepository.listAttempts(params!),
    { keepPreviousData: true, revalidateOnFocus: false },
  );
