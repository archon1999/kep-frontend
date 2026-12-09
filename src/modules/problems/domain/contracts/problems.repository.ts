import { ApiProblemsListParams } from 'shared/api/orval/generated/endpoints/index.schemas';
import {
  AttemptDetail,
  AttemptFilterOption,
  AttemptListItem,
  DifficultyBreakdown,
  PeriodRatingEntry,
  ProblemAttemptSummary,
  ProblemCategory,
  ProblemCharacter,
  ProblemContestPreview,
  ProblemDetail,
  ProblemGroup,
  ProblemLanguageOption,
  ProblemListItem,
  ProblemSolution,
  ProblemSolver,
  ProblemSolversOrdering,
  ProblemStatistics,
  ProblemTag,
  ProblemTopic,
  ProblemVoteResult,
  ProblemsRatingHistoryEntry,
  ProblemsRatingRow,
  ProblemsRatingSummary,
  ProblemsUserStatistics,
  ProblemsUserStatisticsActivity,
  ProblemsUserStatisticsHeatmap,
  RecommendationResolveResponse,
  StudyPlanDetail,
  StudyPlanListItem,
} from '../entities/problem.entity.ts';

export interface PageResult<T> {
  page: number;
  pageSize: number;
  total: number;
  pagesCount: number;
  data: T[];
  pinnedRows?: T[];
}

export type ProblemsListParams = Omit<ApiProblemsListParams, 'tags' | 'favorites' | 'topic'> & {
  status?: number;
  tags?: number[];
  topic?: number;
  groups?: number[];
  character?: string;
  search?: string;
  favorites?: boolean;
  exclusive_lang?: string;
  competitive_langs_only?: string;
  problem_rating_min?: string;
  problem_rating_max?: string;
};

export type ProblemsRatingParams = {
  ordering?: string;
  page?: number;
  pageSize?: number;
  pinCurrentUser?: boolean;
};

export type ProblemsRatingHistoryParams = {
  ordering?: string;
  type?: number;
  page?: number;
  pageSize?: number;
};

export type AttemptsListParams = {
  ordering?: string;
  username?: string;
  problemId?: number;
  contestId?: number;
  duelId?: number;
  contestProblem?: string;
  duelProblem?: string;
  verdict?: number;
  lang?: string;
  testCaseNumber?: number;
  testCaseNumberOperator?: 'lt' | 'exact' | 'gt';
  page?: number;
  pageSize?: number;
};

export type ContestantAttemptsParams = {
  contestId: number | string;
  contestantId: number | string;
  page: number;
  pageSize: number;
};

export type ProblemsStatisticsParams = {
  year?: number;
  days?: number;
};

export type RecommendationResolveParams = {
  answers: Record<string, string>;
  currentFilters?: Partial<ProblemsListParams>;
};

export type ProblemSolversParams = {
  ordering?: ProblemSolversOrdering;
  page?: number;
  pageSize?: number;
};

export interface ProblemsRepository {
  getProblem(id: number): Promise<ProblemDetail>;
  getProblemNext(id: number): Promise<number | null>;
  getProblemPrev(id: number): Promise<number | null>;
  likeProblem(id: number): Promise<ProblemVoteResult>;
  dislikeProblem(id: number): Promise<ProblemVoteResult>;
  addFavorite(id: number): Promise<ProblemVoteResult>;
  removeFavorite(id: number): Promise<void>;
  listStudyPlans(): Promise<StudyPlanListItem[]>;
  getStudyPlan(id: number): Promise<StudyPlanDetail>;
  purchaseStudyPlan(id: number): Promise<void>;
  resolveRecommendation(
    payload: RecommendationResolveParams,
  ): Promise<RecommendationResolveResponse>;
  listTags(): Promise<ProblemTag[]>;
  listTopics(): Promise<ProblemTopic[]>;
  addTag(problemId: number, tagId: number): Promise<void>;
  removeTag(problemId: number, tagId: number): Promise<void>;
  addTopic(problemId: number, topicId: number): Promise<void>;
  removeTopic(problemId: number, topicId: number): Promise<void>;
  getProblemSolution(problemId: number): Promise<ProblemSolution>;
  purchaseSolution(problemId: number): Promise<void>;
  purchaseCheckSamples(problemId: number): Promise<void>;
  getProblemStatistics(problemId: number): Promise<ProblemStatistics>;
  listProblemSolvers(
    problemId: number,
    params?: ProblemSolversParams,
  ): Promise<PageResult<ProblemSolver>>;
  saveCheckInput(problemId: number, source: string): Promise<void>;
  submitSolution(
    problemId: number,
    payload: { sourceCode: string; lang: string; [key: string]: unknown },
  ): Promise<number | undefined>;
  runCustomTest(payload: {
    problemId?: number | string;
    sourceCode: string;
    lang: string;
    inputData: string;
  }): Promise<{ id?: number }>;
  answerForInput(
    problemId: number,
    payload: { input_data: string; sourceCode?: string; lang?: string },
  ): Promise<{ id?: number }>;
  checkSampleTests(
    problemId: number,
    payload: { sourceCode: string; lang: string },
  ): Promise<{ id?: number }>;
  list(params: ProblemsListParams): Promise<PageResult<ProblemListItem>>;
  listLanguages(): Promise<ProblemLanguageOption[]>;
  listCategories(): Promise<ProblemCategory[]>;
  listGroups(): Promise<ProblemGroup[]>;
  listCharacters(params: ProblemsListParams): Promise<ProblemCharacter[]>;
  listMostViewed(): Promise<ProblemListItem[]>;
  getLastContest(): Promise<ProblemContestPreview | null>;
  listUserAttempts(username: string, pageSize?: number): Promise<ProblemAttemptSummary[]>;
  getUserRating(username: string): Promise<ProblemsRatingSummary | null>;
  listRating(params: ProblemsRatingParams): Promise<PageResult<ProblemsRatingRow>>;
  listPeriodRating(period: 'today' | 'week' | 'month'): Promise<PeriodRatingEntry[]>;
  listRatingHistory(
    params: ProblemsRatingHistoryParams,
  ): Promise<PageResult<ProblemsRatingHistoryEntry>>;
  listAttempts(params: AttemptsListParams): Promise<PageResult<AttemptListItem>>;
  listContestantAttempts(params: ContestantAttemptsParams): Promise<PageResult<AttemptListItem>>;
  getAttempt(attemptId: number): Promise<AttemptDetail>;
  purchaseAttempt(attemptId: number): Promise<void>;
  purchaseAttemptTest(attemptId: number): Promise<void>;
  listVerdicts(): Promise<AttemptFilterOption[]>;
  getUserStatistics(
    username: string,
    params?: ProblemsStatisticsParams,
  ): Promise<ProblemsUserStatistics>;
  getUserStatisticsActivity(
    username: string,
    params?: Pick<ProblemsStatisticsParams, 'days'>,
  ): Promise<ProblemsUserStatisticsActivity>;
  getUserStatisticsHeatmap(
    username: string,
    params?: Pick<ProblemsStatisticsParams, 'year'>,
  ): Promise<ProblemsUserStatisticsHeatmap>;
  rerunAttempt(attemptId: number): Promise<void>;
  mapDifficulties(stats: unknown): DifficultyBreakdown;
}
