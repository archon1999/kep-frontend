import type { TFunction } from 'i18next';
import type { AttemptJudgeSummary } from 'modules/problems/domain/entities/problem.entity';

export function formatAttemptFeedback(t: TFunction, feedback?: AttemptJudgeSummary['feedback']) {
  if (!feedback) return '';
  const message = t(`problems.attempts.feedback.${feedback.code}`, { defaultValue: '' });
  return message && feedback.subject ? `${feedback.subject} — ${message}` : message;
}
