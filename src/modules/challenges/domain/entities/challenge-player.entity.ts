export interface ChallengePlayer {
  username: string;
  isBot?: boolean;
  nextAnswerInMs?: number | null;
  avatar?: string;
  result: number;
  results: number[];
  rating: number;
  newRating: number;
  rankTitle: string;
  newRankTitle: string;
  delta: number;
}
