import type { InspectionRow } from '../../domain/entities/challenge-inspection';

interface InspectionDto {
  number: number;
  questions: {
    id: number;
    player: 1 | 2 | null;
    type: number;
    body: string;
    chapter: string | null;
    audio: string | null;
    options: string[];
    secondary: string[];
    board: { fen: string; initial_move?: string; initialMove?: string; orientation: string } | null;
    problem: {
      title: string;
      body: string;
      input_data?: string;
      inputData?: string;
      output_data?: string;
      outputData?: string;
    } | null;
  }[];
}

export const mapChallengeInspection = (rows: InspectionDto[]): InspectionRow[] =>
  rows.map(({ number, questions }) => ({
    number,
    questions: questions.map(
      ({ id, player, type, body, chapter, audio, options, secondary, board, problem }) => ({
        id,
        player,
        type,
        body,
        chapter: chapter ?? undefined,
        audio: audio ?? undefined,
        options,
        secondary,
        board: board
          ? {
              fen: board.fen,
              initialMove: board.initialMove ?? board.initial_move ?? '',
              orientation: board.orientation === 'black' ? 'black' : 'white',
            }
          : undefined,
        problem: problem
          ? {
              title: problem.title,
              body: problem.body,
              inputData: problem.inputData ?? problem.input_data ?? '',
              outputData: problem.outputData ?? problem.output_data ?? '',
            }
          : undefined,
      }),
    ),
  }));
