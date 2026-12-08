import { getStoredLocale, toBackendLanguage } from 'app/locales/locale.ts';
import { instance } from 'shared/api/http/axiosInstance.ts';
import { getCsrfToken } from 'shared/api/http/csrf.ts';

export interface ChallengeListParams {
  page?: number;
  pageSize?: number;
  username?: string;
  arenaId?: number;
  ordering?: string;
}

export type ChallengePenaltyReason = 'blur' | 'route_leave' | 'pagehide' | 'reconcile';

export interface ChallengeAntiCheatPenaltyBody {
  questionNumber: number;
  reason?: ChallengePenaltyReason;
}

export interface ChessMoveBody {
  questionNumber: number;
  playedLine: string[];
  forceFail?: boolean;
  finish?: boolean;
}

const baseURL = import.meta.env.VITE_API_URL || '';
const basicAuthLogin = import.meta.env.VITE_BASIC_AUTH_LOGIN;
const basicAuthPassword = import.meta.env.VITE_BASIC_AUTH_PASSWORD;
const shouldUseBasicAuth = import.meta.env.DEV;

const getBasicAuthHeader = () => {
  if (!basicAuthLogin || !basicAuthPassword) return null;

  return `Basic ${btoa(`${basicAuthLogin}:${basicAuthPassword}`)}`;
};

const buildPenaltyBody = (body: ChallengeAntiCheatPenaltyBody) => ({
  question_number: body.questionNumber,
  reason: body.reason,
});

const buildChessMoveBody = (body: ChessMoveBody) => ({
  question_number: body.questionNumber,
  played_line: body.playedLine,
  force_fail: body.forceFail ?? false,
  finish: body.finish ?? false,
});

const buildPenaltyUrl = (challengeId: number | string) =>
  `${baseURL}/api/challenges/${challengeId}/anti-cheat-penalty/`;

export const sendChallengeAntiCheatPenaltyKeepalive = (
  challengeId: number | string,
  body: ChallengeAntiCheatPenaltyBody,
) => {
  const locale = getStoredLocale();
  const djangoLanguage = toBackendLanguage(locale);
  const headers: Record<string, string> = {
    'Accept-Language': locale,
    'Content-Type': 'application/json',
    'Django-Language': djangoLanguage,
  };
  const basicAuthHeader = shouldUseBasicAuth ? getBasicAuthHeader() : null;
  const csrfToken = getCsrfToken();

  if (basicAuthHeader) {
    headers.Authorization = basicAuthHeader;
  }
  if (csrfToken) {
    headers['X-CSRFToken'] = csrfToken;
  }

  fetch(buildPenaltyUrl(challengeId), {
    method: 'POST',
    credentials: 'include',
    keepalive: true,
    headers,
    body: JSON.stringify(buildPenaltyBody(body)),
  }).catch(() => undefined);
};

export const challengesApiClient = {
  getChallengeCalls: async () => {
    const response = await instance.get('/api/challenge-calls/');
    return response.data;
  },
  createChallengeCall: async (payload: {
    timeSeconds: number;
    questionsCount: number;
    chapters?: number[];
  }) => {
    const response = await instance.post('/api/challenge-calls/new/', {
      time_seconds: payload.timeSeconds,
      questions_count: payload.questionsCount,
      chapters: payload.chapters ?? [],
    });
    return response.data;
  },
  deleteChallengeCall: async (challengeCallId: number) => {
    const response = await instance.delete(`/api/challenge-calls/${challengeCallId}/delete/`);
    return response.data;
  },
  acceptChallengeCall: async (challengeCallId: number) => {
    const response = await instance.post(`/api/challenge-calls/${challengeCallId}/accept/`);
    return response.data;
  },
  listChallenges: async (params?: ChallengeListParams) => {
    const response = await instance.get('/api/challenges/', {
      params: {
        page: params?.page,
        page_size: params?.pageSize,
        username: params?.username,
        arenaId: params?.arenaId,
        ordering: params?.ordering,
      },
    });
    return response.data;
  },
  inspectQuestions: async (challengeId: number) => {
    const response = await instance.get(`/api/challenges/${challengeId}/questions/`);
    return response.data;
  },
  getChallenge: async (challengeId: number | string) => {
    const response = await instance.get(`/api/challenges/${challengeId}/`);
    return response.data;
  },
  startChallenge: async (challengeId: number) => {
    const response = await instance.post(`/api/challenges/${challengeId}/start/`);
    return response.data;
  },
  submitAnswer: async (
    challengeId: number,
    body: {
      question_number: number;
      source?: 'answer' | 'timeout' | 'finish';
      answer: unknown;
      finish?: boolean;
      force_fail?: boolean;
    },
  ) => {
    const response = await instance.post(`/api/challenges/${challengeId}/check-answer/`, body);
    return response.data;
  },
  submitChessMove: async (challengeId: number, body: ChessMoveBody) => {
    const response = await instance.post(
      `/api/challenges/${challengeId}/chess-move/`,
      buildChessMoveBody(body),
    );
    return response.data;
  },
  applyAntiCheatPenalty: async (challengeId: number, body: ChallengeAntiCheatPenaltyBody) => {
    const response = await instance.post(
      `/api/challenges/${challengeId}/anti-cheat-penalty/`,
      buildPenaltyBody(body),
    );
    return response.data;
  },
  listRating: async (params?: ChallengeListParams) => {
    const response = await instance.get('/api/challenges-rating/', {
      params: {
        page: params?.page,
        page_size: params?.pageSize,
        ordering: params?.ordering,
      },
    });
    return response.data;
  },
  listRatingChanges: async (username: string) => {
    const response = await instance.get(`/api/challenges-rating/${username}/rating-changes/`);
    return response.data;
  },
  getUserStatistics: async (username: string) => {
    const response = await instance.get(`/api/challenges-rating/${username}/statistics/`);
    return response.data;
  },
  getUserRating: async (username: string) => {
    const response = await instance.get(`/api/challenges-rating/${username}/`);
    return response.data;
  },
  listUserChallenges: async (params: { username: string; page?: number; pageSize?: number }) => {
    const response = await instance.get('/api/challenges/', {
      params: {
        username: params.username,
        page: params.page,
        page_size: params.pageSize,
      },
    });
    return response.data;
  },
  listChapters: async () => {
    const response = await instance.get('/api/chapters/');
    return response.data;
  },
};
