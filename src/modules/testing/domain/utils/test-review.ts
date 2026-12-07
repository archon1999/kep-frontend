import type { ReviewedQuestion } from '../entities/test-review.types.ts';

export const reviewStatus = (question: Pick<ReviewedQuestion, 'answered' | 'correct'>) =>
  !question.answered ? 'skipped' : question.correct ? 'correct' : 'incorrect';

export const reviewSummary = (questions: ReviewedQuestion[]) => {
  const totals = { correct: 0, incorrect: 0, skipped: 0 };
  for (const q of questions) totals[reviewStatus(q)]++;
  return totals;
};
