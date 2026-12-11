import type { AttemptListItem } from '../entities/problem.entity.ts';

export function canOpenAttemptProtocol(attempt: AttemptListItem | null | undefined): boolean {
  return Boolean(attempt && (attempt.canViewProtocol ?? !attempt.contestId));
}
