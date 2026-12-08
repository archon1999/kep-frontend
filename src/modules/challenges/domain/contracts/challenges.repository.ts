import { Chapter } from 'modules/testing/domain/entities/chapter.entity.ts';
import { Question } from 'modules/testing/domain/entities/question.entity.ts';
import type { InspectionRow } from '../entities/challenge-inspection';
import {
  Challenge,
  ChallengeCall,
  ChallengeRatingChange,
  ChallengeRatingRow,
  ChallengeUserStatistics,
} from '../index.ts';

export interface PageResult<T> {
  page: number;
  pageSize: number;
  count: number;
  total: number;
  pagesCount: number;
  data: T[];
  pinnedRows?: T[];
}

export interface ChallengeRatingParams {
  page?: number;
  pageSize?: number;
  ordering?: string;
  pinCurrentUser?: boolean;
}

export type ChessChallengeResult = 'solved' | 'failed';

export interface ChessChallengeAnswer {
  playedLine: string[];
  result: ChessChallengeResult;
}

export interface ChallengeAnswerPayload {
  questionNumber: number;
  source?: 'answer' | 'timeout' | 'finish';
  answer: unknown | ChessChallengeAnswer;
  isFinish?: boolean;
  forceFail?: boolean;
}

export interface ChallengeStartResponse {
  success: boolean;
  challengeId?: number;
}

export interface ChallengeCheckResponse {
  success: boolean;
  accepted: boolean;
  code?: string;
  timedOut?: boolean;
  nextQuestionNumber?: number;
}

export interface ChessMovePayload {
  questionNumber: number;
  playedLine: string[];
  forceFail?: boolean;
  finish?: boolean;
}

export type ChessMoveStatus = 'in_progress' | 'solved' | 'failed' | 'finished';

export interface ChessMoveResponse {
  status: ChessMoveStatus;
  success: boolean;
  replyMove?: string;
  nextQuestionNumber: number;
  mistakesUsed: number;
  challengeFinished: boolean;
}

export type ChallengePenaltyReason = 'blur' | 'route_leave' | 'pagehide' | 'reconcile';

export interface ChallengeAntiCheatPenaltyPayload {
  questionNumber: number;
  reason?: ChallengePenaltyReason;
}

export interface ChallengeAntiCheatPenaltyResponse {
  success: boolean;
  penalized: boolean;
  remainingTimeSeconds: number;
  nextQuestionNumber: number;
}

export interface ChallengesRepository {
  sendAntiCheatPenaltyOnExit(
    challengeId: number | string,
    payload: ChallengeAntiCheatPenaltyPayload,
  ): void;
  getChallengeCalls: () => Promise<ChallengeCall[]>;
  createChallengeCall: (payload: {
    timeSeconds: number;
    questionsCount: number;
    chapters?: number[];
  }) => Promise<void>;
  deleteChallengeCall: (id: number) => Promise<void>;
  acceptChallengeCall: (id: number) => Promise<ChallengeStartResponse>;
  listChallenges: (params?: {
    page?: number;
    pageSize?: number;
    username?: string;
    arenaId?: number;
  }) => Promise<PageResult<Challenge>>;
  inspectQuestions: (challengeId: number) => Promise<InspectionRow[]>;
  getChallenge: (challengeId: number | string) => Promise<Challenge>;
  startChallenge: (challengeId: number) => Promise<void>;
  submitAnswer: (
    challengeId: number,
    payload: ChallengeAnswerPayload,
  ) => Promise<ChallengeCheckResponse>;
  submitChessMove: (challengeId: number, payload: ChessMovePayload) => Promise<ChessMoveResponse>;
  applyAntiCheatPenalty: (
    challengeId: number,
    payload: ChallengeAntiCheatPenaltyPayload,
  ) => Promise<ChallengeAntiCheatPenaltyResponse>;
  listRating: (params?: ChallengeRatingParams) => Promise<PageResult<ChallengeRatingRow>>;
  listRatingChanges: (username: string) => Promise<ChallengeRatingChange[]>;
  getUserStatistics: (username: string) => Promise<ChallengeUserStatistics | null>;
  getUserRating: (username: string) => Promise<ChallengeRatingRow | null>;
  listUserChallenges: (params: {
    username: string;
    page?: number;
    pageSize?: number;
  }) => Promise<PageResult<Challenge>>;
  listChapters: () => Promise<Chapter[]>;
  hydrateQuestion: (question: Question) => Question;
}
