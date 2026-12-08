import { Chapter } from 'modules/testing/domain/entities/chapter.entity.ts';
import { Question } from 'modules/testing/domain/entities/question.entity.ts';
import { hydrateQuestion } from 'modules/testing/domain/utils/hydrate-question';
import {
  Challenge,
  ChallengeCall,
  ChallengeRatingChange,
  ChallengeRatingRow,
  ChallengeUserStatistics,
} from '../../domain';
import {
  ChallengeAnswerPayload,
  ChallengeAntiCheatPenaltyPayload,
  ChallengeAntiCheatPenaltyResponse,
  ChallengeCheckResponse,
  ChallengeRatingParams,
  ChallengeStartResponse,
  ChallengesRepository,
  ChessChallengeAnswer,
  ChessMovePayload,
  ChessMoveResponse,
  PageResult,
} from '../../domain/contracts/challenges.repository.ts';
import {
  type ChallengeListParams,
  challengesApiClient,
  sendChallengeAntiCheatPenaltyKeepalive,
} from '../api/challenges.client.ts';
import { mapChallengeInspection } from '../mappers/challenge-inspection.mapper';
import { mapChallengeUserStatistics } from '../mappers/challenge-statistics.mapper.ts';
import {
  extractList,
  mapChallenge,
  mapChallengeCall,
  mapChallengeRating,
  mapChallengeRatingChange,
  mapPageResult,
} from '../mappers/challenge.mapper.ts';

export class HttpChallengesRepository implements ChallengesRepository {
  sendAntiCheatPenaltyOnExit(
    challengeId: number | string,
    payload: ChallengeAntiCheatPenaltyPayload,
  ): void {
    sendChallengeAntiCheatPenaltyKeepalive(challengeId, payload);
  }

  private mapChallengeAnswer(answer: ChallengeAnswerPayload['answer']): unknown {
    const chessAnswer = answer as Partial<ChessChallengeAnswer> | null;

    if (
      chessAnswer &&
      Array.isArray(chessAnswer.playedLine) &&
      typeof chessAnswer.result === 'string'
    ) {
      return {
        played_line: chessAnswer.playedLine,
        result: chessAnswer.result,
      };
    }

    return answer;
  }

  async getChallengeCalls(): Promise<ChallengeCall[]> {
    const result = await challengesApiClient.getChallengeCalls();
    return extractList(result).map(mapChallengeCall);
  }

  async createChallengeCall(payload: {
    timeSeconds: number;
    questionsCount: number;
    chapters?: number[];
  }): Promise<void> {
    await challengesApiClient.createChallengeCall(payload);
  }

  async deleteChallengeCall(id: number): Promise<void> {
    await challengesApiClient.deleteChallengeCall(id);
  }

  async acceptChallengeCall(id: number): Promise<ChallengeStartResponse> {
    const result = await challengesApiClient.acceptChallengeCall(id);
    return {
      success: Boolean(result?.success ?? result?.challengeId),
      challengeId: result?.challengeId ?? result?.challenge_id,
    };
  }

  async listChallenges(params?: ChallengeListParams): Promise<PageResult<Challenge>> {
    const response = await challengesApiClient.listChallenges(params);
    return mapPageResult<Challenge>(response, mapChallenge);
  }

  async inspectQuestions(challengeId: number) {
    return mapChallengeInspection(await challengesApiClient.inspectQuestions(challengeId));
  }

  async getChallenge(challengeId: number | string): Promise<Challenge> {
    const result = await challengesApiClient.getChallenge(challengeId);
    return mapChallenge(result);
  }

  async startChallenge(challengeId: number): Promise<void> {
    await challengesApiClient.startChallenge(challengeId);
  }

  async submitAnswer(
    challengeId: number,
    payload: ChallengeAnswerPayload,
  ): Promise<ChallengeCheckResponse> {
    const response = await challengesApiClient.submitAnswer(challengeId, {
      question_number: payload.questionNumber,
      source: payload.source ?? (payload.isFinish ? 'finish' : 'answer'),
      answer: this.mapChallengeAnswer(payload.answer),
      finish: payload.isFinish,
      force_fail: payload.forceFail,
    });
    return {
      success: Boolean(response?.success ?? response?.ok ?? response?.isCorrect),
      accepted: response?.accepted !== false,
      code: response?.code,
      timedOut: Boolean(response?.timedOut ?? response?.timed_out),
      nextQuestionNumber: response?.nextQuestionNumber ?? response?.next_question_number,
    };
  }

  async submitChessMove(
    challengeId: number,
    payload: ChessMovePayload,
  ): Promise<ChessMoveResponse> {
    const response = await challengesApiClient.submitChessMove(challengeId, payload);
    return {
      status: response?.status ?? 'failed',
      success: Boolean(response?.success),
      replyMove: response?.replyMove ?? response?.reply_move,
      nextQuestionNumber: response?.nextQuestionNumber ?? response?.next_question_number ?? 0,
      mistakesUsed: response?.mistakesUsed ?? response?.mistakes_used ?? 0,
      challengeFinished: Boolean(response?.challengeFinished ?? response?.challenge_finished),
    };
  }

  async applyAntiCheatPenalty(
    challengeId: number,
    payload: ChallengeAntiCheatPenaltyPayload,
  ): Promise<ChallengeAntiCheatPenaltyResponse> {
    const response = await challengesApiClient.applyAntiCheatPenalty(challengeId, payload);
    return {
      success: Boolean(response?.success),
      penalized: Boolean(response?.penalized),
      remainingTimeSeconds: response?.remainingTimeSeconds ?? response?.remaining_time_seconds ?? 0,
      nextQuestionNumber: response?.nextQuestionNumber ?? response?.next_question_number ?? 0,
    };
  }

  async listRating(params?: ChallengeRatingParams): Promise<PageResult<ChallengeRatingRow>> {
    const response = await challengesApiClient.listRating({
      ...params,
      pin_current_user: params?.pinCurrentUser ? 'true' : undefined,
    } as any);
    return mapPageResult<ChallengeRatingRow>(response, mapChallengeRating);
  }

  async listRatingChanges(username: string): Promise<ChallengeRatingChange[]> {
    const response = await challengesApiClient.listRatingChanges(username);
    return extractList(response).map(mapChallengeRatingChange);
  }

  async getUserRating(username: string): Promise<ChallengeRatingRow | null> {
    const response = await challengesApiClient.getUserRating(username);
    if (!response) return null;
    return mapChallengeRating(response);
  }

  async getUserStatistics(username: string): Promise<ChallengeUserStatistics | null> {
    const response = await challengesApiClient.getUserStatistics(username);
    if (!response) return null;
    return mapChallengeUserStatistics(response);
  }

  async listUserChallenges(params: {
    username: string;
    page?: number;
    pageSize?: number;
  }): Promise<PageResult<Challenge>> {
    const response = await challengesApiClient.listUserChallenges(params);
    return mapPageResult<Challenge>(response, mapChallenge);
  }

  async listChapters(): Promise<Chapter[]> {
    const response = await challengesApiClient.listChapters();
    return extractList<Chapter>(response);
  }

  hydrateQuestion(question: Question): Question {
    return hydrateQuestion(question);
  }
}
