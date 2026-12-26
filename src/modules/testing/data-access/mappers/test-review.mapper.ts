import { decodeHtmlEntities } from '../../../../shared/lib/html.ts';
import type { TestReview } from '../../domain/entities/test-review.types.ts';
import type { QuestionType } from '../../domain/enums/question-type.enum.ts';

interface ReviewDto {
  journal?: string;
  id: number;
  testId?: number;
  test_id?: number;
  title: string;
  hidden: boolean;
  finished: string;
  solved: number;
  total: number;
  questions: {
    lesson?: number;
    number: number;
    type: QuestionType;
    body: string;
    audio?: string | null;
    answered: boolean;
    correct: boolean;
    revised: boolean;
    options: { text: string; selected: boolean; correct: boolean }[];
    submitted: string[];
    expected: string[];
    explanation: string;
    example: string;
  }[];
}

export const mapTestReview = (dto: ReviewDto): TestReview => ({
  id: dto.id,
  journal: dto.journal,
  testId: dto.testId ?? dto.test_id!,
  title: dto.title,
  hidden: dto.hidden,
  finished: dto.finished,
  solved: dto.solved,
  total: dto.total,
  questions: dto.questions.map((q) => ({
    number: q.number,
    lesson: q.lesson,
    type: q.type,
    body: q.body,
    audio: q.audio || undefined,
    answered: q.answered,
    correct: q.correct,
    revised: q.revised,
    options: q.options.map(({ text, selected, correct }) => ({
      text: decodeHtmlEntities(text),
      selected,
      correct,
    })),
    submitted: q.submitted,
    expected: q.expected,
    explanation: q.explanation,
    example: q.example,
  })),
});
