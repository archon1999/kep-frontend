export type DifficultyKey =
  | 'beginner'
  | 'basic'
  | 'normal'
  | 'medium'
  | 'advanced'
  | 'hard'
  | 'extremal';

export type DifficultyColor = 'success' | 'info' | 'primary' | 'warning' | 'error' | 'secondary';

export type DifficultyOption = { value: number; key: DifficultyKey; label: string };

export const difficultyOptions: DifficultyOption[] = [
  { value: 1, key: 'beginner', label: 'problems.difficulty.beginner' },
  { value: 2, key: 'basic', label: 'problems.difficulty.basic' },
  { value: 3, key: 'normal', label: 'problems.difficulty.normal' },
  { value: 4, key: 'medium', label: 'problems.difficulty.medium' },
  { value: 5, key: 'advanced', label: 'problems.difficulty.advanced' },
  { value: 6, key: 'hard', label: 'problems.difficulty.hard' },
  { value: 7, key: 'extremal', label: 'problems.difficulty.extremal' },
];

export const difficultyColorByKey: Record<DifficultyKey, DifficultyColor> = {
  beginner: 'success',
  basic: 'info',
  normal: 'info',
  medium: 'primary',
  advanced: 'secondary',
  hard: 'warning',
  extremal: 'error',
};

export const difficultyColorByValue: Record<number, DifficultyColor> = Object.fromEntries(
  difficultyOptions.map(({ value, key }) => [value, difficultyColorByKey[key]]),
);

export const getDifficultyLabelKey = (difficulty?: number) =>
  difficultyOptions.find((item) => item.value === difficulty)?.label;

export const getDifficultyColor = (difficulty?: number): DifficultyColor =>
  difficultyColorByValue[difficulty ?? 0] ?? 'primary';
