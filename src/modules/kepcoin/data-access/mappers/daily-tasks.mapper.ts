import type {
  DailyTaskBoard,
  DailyTaskKind,
  DailyTaskTier,
} from '../../domain/entities/daily-tasks.types';

export interface ApiDailyTasks {
  streak: number;
  maxStreak: number;
  setBonus?: { kepcoin: number; awarded: boolean } | null;
  dailyTasks: {
    type: 1 | 2 | 3;
    tier?: DailyTaskTier | null;
    kepcoin: number;
    progress: number;
    total: number;
    completed: boolean;
    description: string;
  }[];
}

const kinds: Record<number, DailyTaskKind> = { 1: 'problem', 2: 'test', 3: 'challenge' };
const tierOrder = { easy: 0, medium: 1, hard: 2 };

export const mapDailyTasks = (response: ApiDailyTasks): DailyTaskBoard => {
  const tasks = response.dailyTasks.map(({ type, kepcoin, ...task }) => ({
    ...task,
    kind: kinds[type],
    reward: kepcoin,
  }));
  if (tasks.every((task) => task.tier)) {
    tasks.sort((a, b) => tierOrder[a.tier!] - tierOrder[b.tier!]);
  }
  const completedCount = tasks.filter((task) => task.completed).length;

  return {
    streak: response.streak,
    maxStreak: response.maxStreak,
    tasks,
    completedCount,
    streakSecured: completedCount > 0,
    setBonus: response.setBonus
      ? { reward: response.setBonus.kepcoin, awarded: response.setBonus.awarded }
      : null,
  };
};
