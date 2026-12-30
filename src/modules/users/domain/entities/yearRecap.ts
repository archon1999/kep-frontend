type RecapCounts = {
  username: string;
  final: boolean;
  solved: number;
  firstTry: number;
  attempts: number;
  contests: number;
};
export type RecapSummary = RecapCounts & { tries: number | null };

type Solve = { id: number; title: string | null; at: string };
export type RecapStory = Solve & {
  tries: number;
  verdicts: string[];
  lang: string;
  start: string;
  seconds: number;
};

export type RecapContest = {
  id: number;
  title: string;
  finish: string;
  team: boolean;
  rank: number;
  participants: number;
  delta: number | null;
  solved: number;
  total: number | null;
  symbol: string | null;
  remaining: number | null;
  best: boolean;
};

export type YearRecap = RecapCounts & {
  activeDays: number;
  streak: number;
  months: {
    solved: number;
    activeDays: number;
    firstId: number | null;
    firstTitle: string | null;
  }[];
  languages: { lang: string; count: number }[];
  first: Solve | null;
  story: RecapStory | null;
  peak: { date: string; count: number } | null;
  contest: RecapContest | null;
};
