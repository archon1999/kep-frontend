import { ChipProps } from '@mui/material';
import type { TFunction } from 'i18next';
import { Verdicts } from 'modules/problems/domain/entities/problem.entity';

export { Verdicts } from 'modules/problems/domain/entities/problem.entity';

export type VerdictKey = Verdicts;

export const verdictColorMap: Record<VerdictKey, ChipProps['color']> = {
  [Verdicts.InQueue]: 'warning',
  [Verdicts.Running]: 'secondary',
  [Verdicts.JudgementFailed]: 'default',
  [Verdicts.Accepted]: 'success',
  [Verdicts.WrongAnswer]: 'error',
  [Verdicts.TimeLimitExceeded]: 'error',
  [Verdicts.RuntimeError]: 'error',
  [Verdicts.OutputFormatError]: 'warning',
  [Verdicts.MemoryLimitExceeded]: 'error',
  [Verdicts.Rejected]: 'error',
  [Verdicts.CompilationError]: 'error',
  [Verdicts.CommandExecutingError]: 'error',
  [Verdicts.IdlenessLimitExceeded]: 'error',
  [Verdicts.SyntaxError]: 'error',
  [Verdicts.CheckerNotFound]: 'default',
  [Verdicts.OnlyPython]: 'default',
  [Verdicts.ObjectNotFound]: 'default',
  [Verdicts.PartialSolution]: 'warning',
  [Verdicts.NotAvailableLanguage]: 'default',
  [Verdicts.FakeAccepted]: 'success',
};

export const verdictShortTitle: Record<VerdictKey, string> = {
  [Verdicts.InQueue]: 'InQ',
  [Verdicts.Running]: 'Run',
  [Verdicts.JudgementFailed]: 'JF',
  [Verdicts.Accepted]: 'AC',
  [Verdicts.WrongAnswer]: 'WA',
  [Verdicts.TimeLimitExceeded]: 'TL',
  [Verdicts.RuntimeError]: 'RE',
  [Verdicts.OutputFormatError]: 'PE',
  [Verdicts.MemoryLimitExceeded]: 'ML',
  [Verdicts.Rejected]: 'RJ',
  [Verdicts.CompilationError]: 'CE',
  [Verdicts.CommandExecutingError]: 'CEE',
  [Verdicts.IdlenessLimitExceeded]: 'IL',
  [Verdicts.SyntaxError]: 'SE',
  [Verdicts.CheckerNotFound]: 'CNF',
  [Verdicts.OnlyPython]: 'PY',
  [Verdicts.ObjectNotFound]: 'ONF',
  [Verdicts.PartialSolution]: 'PS',
  [Verdicts.NotAvailableLanguage]: 'NAL',
  [Verdicts.FakeAccepted]: 'AC',
};

export const hideTestCaseFor: VerdictKey[] = [
  Verdicts.Accepted,
  Verdicts.InQueue,
  Verdicts.JudgementFailed,
  Verdicts.Rejected,
  Verdicts.CheckerNotFound,
  Verdicts.OnlyPython,
  Verdicts.PartialSolution,
  Verdicts.FakeAccepted,
];

export const formatBallScore = (balls?: number | null) => {
  if (balls === undefined || balls === null) return undefined;
  if (Number.isInteger(balls)) return String(balls);
  return balls.toFixed(2).replace(/\.?0+$/, '');
};

export const formatBallsLabel = (t: TFunction, value?: number | null, maxValue?: number | null) => {
  const score = formatBallScore(value);
  if (score === undefined) return undefined;

  const maximum = formatBallScore(maxValue);
  return t('problems.attempts.modal.ballScore', {
    value: maximum === undefined ? score : `${score} / ${maximum}`,
    interpolation: { escapeValue: false },
  });
};

export const formatGroupLabel = (t: TFunction, id?: string) => {
  const raw = String(id ?? '').trim();
  const match = raw.match(/^[gG](\d+)$/);
  const label = t('problems.attempts.modal.group');
  return raw ? `${label} ${match?.[1] ?? raw}` : label;
};

export const formatSubtaskLabel = (t: TFunction, id?: string) => {
  const raw = String(id ?? '').trim();
  const match = raw.match(/^[sS](\d+)$/);
  const label = t('problems.attempts.modal.subtask');
  return raw ? `${label} ${match?.[1] ?? raw}` : label;
};
