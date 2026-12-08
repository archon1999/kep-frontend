import type { ChessPuzzlePayload, QuestionType } from 'modules/testing/domain';

export interface InspectionQuestion {
  id: number;
  player: 1 | 2 | null;
  type: QuestionType;
  body: string;
  chapter?: string;
  audio?: string;
  options: string[];
  secondary: string[];
  board?: Pick<ChessPuzzlePayload, 'fen' | 'initialMove' | 'orientation'>;
  problem?: { title: string; body: string; inputData: string; outputData: string };
}

export interface InspectionRow {
  number: number;
  questions: InspectionQuestion[];
}
