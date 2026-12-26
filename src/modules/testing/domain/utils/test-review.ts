import type { ReviewedQuestion } from '../entities/test-review.types.ts';
import { QuestionType } from '../enums/question-type.enum.ts';

export const reviewStatus = (question: Pick<ReviewedQuestion, 'answered' | 'correct'>) =>
  !question.answered ? 'skipped' : question.correct ? 'correct' : 'incorrect';

export const reviewSummary = (questions: ReviewedQuestion[]) => {
  const totals = { correct: 0, incorrect: 0, skipped: 0 };
  for (const q of questions) totals[reviewStatus(q)]++;
  return totals;
};

export type ReviewStatus = ReturnType<typeof reviewStatus>;

export const reviewPage = (
  items: ReviewedQuestion[],
  requested: string | null,
  errorsOnly: boolean,
) => {
  const counts = reviewSummary(items);
  const mistakes = counts.incorrect + counts.skipped;
  const filtered = errorsOnly && mistakes > 0;
  const visible = filtered ? items.filter((q) => reviewStatus(q) !== 'correct') : items;
  const index = Math.max(
    0,
    visible.findIndex((q) => String(q.number) === requested),
  );
  return { counts, mistakes, filtered, visible, index, current: visible[index] };
};

type ComparisonRow = { label: string; mine?: string; expected: string; matches: boolean };

// The API renders pairs in submission order. Use the prompt (or classified item)
// as the key so a correct pair is still aligned after a drag or a language switch.
export const compareAnswers = (item: ReviewedQuestion): ComparisonRow[] | null => {
  if (item.revised || !item.expected.length) return null;
  if (item.type === QuestionType.Ordering) {
    if (item.submitted.length > item.expected.length) return null;
    return item.expected.map((expected, i) => ({
      label: String(i + 1).padStart(2, '0'),
      mine: item.submitted[i],
      expected,
      matches: expected.toLowerCase() === item.submitted[i]?.toLowerCase(),
    }));
  }
  if (item.type !== QuestionType.Conformity && item.type !== QuestionType.Classification)
    return null;
  const parse = (values: string[]) => {
    const pairs = new Map<string, string>();
    for (const value of values) {
      const parts = value.split(' → ');
      if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
      const [key, text] = item.type === QuestionType.Classification ? parts.reverse() : parts;
      if (pairs.has(key)) return null;
      pairs.set(key, text);
    }
    return pairs;
  };
  const actual = parse(item.submitted);
  const correct = parse(item.expected);
  if (!actual || !correct || [...actual.keys()].some((key) => !correct.has(key))) return null;
  return [...correct].map(([label, expected]) => {
    const mine = actual.get(label);
    return { label, mine, expected, matches: mine === expected };
  });
};
