import { apiClient } from 'shared/api';
import { axiosMutator } from 'shared/api/http/axiosMutator';
import {
  ApiContestsList200,
  ApiContestsListParams,
  ApiContestsNewContestantsListParams,
  ApiContestsRatingList200,
  ApiContestsRatingListParams,
  ApiContestsRegistrantsListParams,
  ContestsCategory,
  ContestsRatingDetail,
} from 'shared/api/orval/generated/endpoints/index.schemas';
import type { ContestReplayDto } from '../mappers/contest-replay.mapper';
import type { ResolverDto } from '../mappers/contest-resolver.mapper';
import { cancelContestRegistrationRequest } from './contests.requests.ts';

export const contestsApiClient = {
  getResolver: (id: number | string) =>
    axiosMutator<ResolverDto>({ url: `/api/contests/${id}/resolver/`, method: 'GET' }),
  getReplay: (id: number | string) =>
    axiosMutator<ContestReplayDto>({ url: `/api/contests/${id}/replay/`, method: 'GET' }),
  list: (params?: ApiContestsListParams) =>
    apiClient.apiContestsList(params) as Promise<ApiContestsList200>,
  categories: () => apiClient.apiContestsCategoriesList() as Promise<ContestsCategory[]>,
  rating: (params?: ApiContestsRatingListParams) =>
    apiClient.apiContestsRatingList(params) as Promise<ApiContestsRatingList200>,
  ratingChanges: (username: string) =>
    apiClient.apiContestsRatingRatingChanges(username) as Promise<ContestsRatingDetail>,
  userStatistics: (username: string) =>
    apiClient.apiContestsRatingStatistics(username) as Promise<any>,
  top3Contestants: (contestId: number | string) =>
    apiClient.apiContestsTop3Contestants(String(contestId)) as Promise<any>,
  getFinalists: (id: number | string) =>
    axiosMutator<unknown[]>({ url: `/api/contests/${id}/finalists/`, method: 'GET' }),
  selectFinalist: (id: number | string, contestantId: number, selected: boolean) =>
    axiosMutator<void>({
      url: `/api/contests/${id}/finalists/${contestantId}/`,
      method: 'PUT',
      data: { isFinalist: selected },
    }),
  getById: (id: number | string) => apiClient.apiContestsRead(String(id)) as Promise<any>,
  getMe: (id: number | string) => apiClient.apiContestsMe(String(id)) as Promise<any>,
  getProblems: (id: number | string) => apiClient.apiContestsProblems(String(id)) as Promise<any>,
  getProblem: (id: number | string, symbol: string) =>
    apiClient.apiContestsProblem(String(id), { params: { symbol } }) as Promise<any>,
  getStandings: (id: number | string, params?: ApiContestsNewContestantsListParams) =>
    apiClient.apiContestsNewContestantsList(String(id), params as any) as Promise<any>,
  getContestantTimeline: (contestId: number | string, contestantId: number | string) =>
    axiosMutator<any>({
      url: `/api/contests/${contestId}/new-contestants/${contestantId}/timeline`,
      method: 'GET',
    }),
  getFilters: (id: number | string) => apiClient.apiContestsFilters(String(id)) as Promise<any>,
  getContestants: (id: number | string, params?: { ordering?: string }) =>
    axiosMutator<any>({
      url: `/api/contests/${id}/contestants/`,
      method: 'GET',
      params,
    }),
  getRegistrants: (id: number | string, params?: ApiContestsRegistrantsListParams) =>
    apiClient.apiContestsRegistrantsList(String(id), params) as Promise<any>,
  getQuestions: (id: number | string) => apiClient.apiContestsQuestions(String(id)) as Promise<any>,
  register: (id: number | string, payload?: Record<string, unknown>) =>
    apiClient.apiContestsRegistrationCreate(String(id), (payload ?? {}) as any),
  cancelRegistration: (id: number | string) =>
    axiosMutator<any>(cancelContestRegistrationRequest(id)),
  submitQuestion: (id: number | string, payload: { problem?: string | null; question: string }) =>
    apiClient.apiContestsNewQuestion(String(id), payload as any),
  getStatistics: (id: number | string) =>
    apiClient.apiContestsStatistics(String(id)) as Promise<any>,
  getStatisticsSummary: (id: number | string) =>
    axiosMutator<any>({
      url: `/api/contests/${id}/statistics-summary/`,
      method: 'GET',
    }),
  submitSolution: (
    id: number | string,
    payload: { contestProblem: string; sourceCode: string; lang: string },
  ) =>
    apiClient.apiContestsSubmit(String(id), {
      contest_problem: payload.contestProblem,
      source_code: payload.sourceCode,
      lang: payload.lang,
    } as any),
  purchaseVirtualContest: (id: number | string) =>
    apiClient.apiContestsPurchaseVirtualContest(String(id), {} as any) as Promise<any>,
  startVirtualContest: (id: number | string) =>
    apiClient.apiContestsVirtualContestStart(String(id), {} as any) as Promise<any>,
};
