export type DailyTaskKind = 'problem' | 'test' | 'challenge';
export type DailyTaskTier = 'easy' | 'medium' | 'hard';

export interface DailyTask {
  kind: DailyTaskKind;
  tier?: DailyTaskTier | null;
  reward: number;
  progress: number;
  total: number;
  completed: boolean;
  description: string;
}

export interface DailyTaskBoard {
  streak: number;
  maxStreak: number;
  tasks: DailyTask[];
  completedCount: number;
  streakSecured: boolean;
  setBonus: { reward: number; awarded: boolean } | null;
}
