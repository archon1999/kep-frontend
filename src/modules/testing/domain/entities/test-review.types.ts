import type { QuestionType } from '../enums/question-type.enum.ts';

export interface ReviewChoice {
  text: string;
  selected: boolean;
  correct: boolean;
}

export interface ReviewedQuestion {
  lesson?: number;
  number: number;
  type: QuestionType;
  body: string;
  audio?: string;
  answered: boolean;
  correct: boolean;
  revised: boolean;
  options: ReviewChoice[];
  submitted: string[];
  expected: string[];
  explanation: string;
  example: string;
}

export interface TestReview {
  journal?: string;
  id: number;
  testId: number;
  title: string;
  hidden: boolean;
  finished: string;
  solved: number;
  total: number;
  questions: ReviewedQuestion[];
}
