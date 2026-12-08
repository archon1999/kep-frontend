import { mapQuestion } from 'modules/testing/data-access/mappers/test.mapper.ts';
import { hydrateQuestion } from 'modules/testing/domain/utils/hydrate-question';
import { PageResult } from '../../domain/contracts/challenges.repository.ts';
import {
  Challenge,
  ChallengeCall,
  ChallengePlayer,
  ChallengeQuestion,
  ChallengeQuestionTimeType,
  ChallengeRatingChange,
  ChallengeRatingRow,
  ChallengeStatus,
} from '../../domain/index.ts';

export const extractList = <T = any>(payload: unknown): T[] => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray((payload as { data?: unknown[] } | null)?.data))
    return (payload as { data: T[] }).data;
  if (Array.isArray((payload as { results?: unknown[] } | null)?.results))
    return (payload as { results: T[] }).results;
  return [];
};

const normalizePlayer = (payload: any): ChallengePlayer => ({
  username: payload?.username ?? '',
  avatar: payload?.avatar ?? undefined,
  isBot: Boolean(payload?.isBot ?? payload?.is_bot),
  nextAnswerInMs: payload?.nextAnswerInMs ?? payload?.next_answer_in_ms ?? null,
  result: Number(payload?.result ?? 0),
  results: [...(payload?.results ?? [])],
  rating: Number(payload?.rating ?? 0),
  newRating: Number(payload?.newRating ?? payload?.new_rating ?? payload?.rating ?? 0),
  rankTitle: payload?.rankTitle ?? payload?.rank_title ?? '',
  newRankTitle:
    payload?.newRankTitle ??
    payload?.new_rank_title ??
    payload?.rankTitle ??
    payload?.rank_title ??
    '',
  delta: Number(payload?.delta ?? 0),
});

const mapChallengeQuestion = (payload: any): ChallengeQuestion => {
  const questionPayload = payload?.question ?? payload;
  const number = payload?.number ?? payload?.questionNumber ?? questionPayload?.number ?? 0;
  if (!payload?.question && !questionPayload?.id) return { number };
  const question = hydrateQuestion(mapQuestion({ ...questionPayload, number }));
  return {
    number,
    question: { ...question, number },
  };
};

export const mapChallenge = (payload: any): Challenge => {
  const nextQuestion = payload?.nextQuestion ?? payload?.next_question;
  const challenge: Challenge = {
    id: payload?.id,
    playerFirst: normalizePlayer(payload?.playerFirst ?? payload?.player_first ?? {}),
    playerSecond: normalizePlayer(payload?.playerSecond ?? payload?.player_second ?? {}),
    finished: payload?.finished ?? payload?.finished_at ?? null,
    questionsCount:
      payload?.questionsCount ?? payload?.questions_count ?? payload?.questions?.length ?? 0,
    timeSeconds: payload?.timeSeconds ?? payload?.time_seconds ?? 0,
    remainingTimeSeconds:
      payload?.remainingTimeSeconds ??
      payload?.remaining_time_seconds ??
      payload?.timeSeconds ??
      payload?.time_seconds ??
      0,
    rated: Boolean(payload?.rated ?? payload?.is_rated ?? false),
    ratingPending: Boolean(payload?.ratingPending ?? payload?.rating_pending),
    ratingReason: payload?.ratingReason ?? payload?.rating_reason,
    questionDeadline: payload?.questionDeadline ?? payload?.question_deadline,
    serverTime: payload?.serverTime ?? payload?.server_time,
    questionTimeType: (payload?.questionTimeType ??
      payload?.question_time_type ??
      ChallengeQuestionTimeType.TimeToOne) as ChallengeQuestionTimeType,
    nextQuestion: nextQuestion ? mapChallengeQuestion(nextQuestion) : undefined,
    status: ChallengeStatus.NotStarted,
  };

  if (challenge.finished && !challenge.ratingPending) {
    challenge.status = ChallengeStatus.Finished;
  } else if ((challenge.nextQuestion?.number ?? 0) === 0) {
    challenge.status = ChallengeStatus.NotStarted;
  } else {
    challenge.status = ChallengeStatus.Already;
  }

  if (!challenge.finished && challenge.nextQuestion?.number && challenge.nextQuestion.number > 0) {
    for (const player of [challenge.playerFirst, challenge.playerSecond]) {
      // The server already limits the bot to answers due on its own clock.
      if (player.isBot) continue;
      for (let i = challenge.nextQuestion.number - 1; i < challenge.questionsCount; i += 1) {
        if (player.results[i] === 1) player.result -= 1;
        player.results[i] = -1;
      }
    }
  }

  return challenge;
};

export const mapChallengeCall = (payload: any): ChallengeCall => ({
  id: payload?.id,
  username: payload?.username ?? payload?.user ?? '',
  rankTitle: payload?.rankTitle ?? payload?.rank_title ?? '',
  timeSeconds: payload?.timeSeconds ?? payload?.time_seconds ?? 0,
  questionsCount: payload?.questionsCount ?? payload?.questions_count ?? 0,
  questionTimeType: (payload?.questionTimeType ??
    payload?.question_time_type ??
    ChallengeQuestionTimeType.TimeToOne) as ChallengeQuestionTimeType,
  chapters: payload?.chapters ?? [],
  created: payload?.created ?? payload?.created_at ?? '',
});

export const mapChallengeRating = (payload: any): ChallengeRatingRow => ({
  rowIndex: payload?.rowIndex ?? payload?.row_index ?? payload?.rank ?? 0,
  username: payload?.username ?? payload?.user?.username ?? '',
  avatar: payload?.avatar ?? payload?.user?.avatar ?? undefined,
  rating: payload?.rating ?? 0,
  rankTitle:
    payload?.rankTitle ??
    payload?.rank_title ??
    payload?.user?.rankTitle ??
    payload?.user?.rank_title ??
    '',
  wins: payload?.wins ?? 0,
  draws: payload?.draws ?? 0,
  losses: payload?.losses ?? 0,
  all: payload?.all ?? payload?.count ?? 0,
});

export const mapChallengeRatingChange = (payload: any): ChallengeRatingChange => ({
  date: payload?.date ?? payload?.created ?? '',
  value: payload?.value ?? payload?.delta ?? payload?.change ?? 0,
});

export const mapPageResult = <T>(payload: any, mapItem: (item: any) => T): PageResult<T> => ({
  page: payload?.page ?? payload?.current_page ?? 1,
  pageSize: payload?.pageSize ?? payload?.page_size ?? payload?.per_page ?? 0,
  count: payload?.count ?? extractList(payload).length,
  total: payload?.total ?? payload?.count ?? 0,
  pagesCount: payload?.pagesCount ?? payload?.total_pages ?? payload?.pages_count ?? 0,
  data: extractList(payload).map(mapItem),
  pinnedRows: ((payload as any)?.pinnedRows ?? (payload as any)?.pinned_rows ?? []).map(
    (item: any) => mapItem(item),
  ),
});

export const challengesMappers = {
  extractList,
  mapChallenge,
  mapChallengeCall,
  mapChallengeRating,
  mapChallengeRatingChange,
  mapPageResult,
};
