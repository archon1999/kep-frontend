import { Chess } from 'chess.js';
import type { ChessPuzzlePayload } from 'modules/testing/domain';

const applyUciMove = (chess: Chess, move: string) =>
  chess.move({
    from: move.slice(0, 2),
    to: move.slice(2, 4),
    promotion: move.slice(4, 5) || undefined,
  });

export const buildPuzzleGame = (
  payload: Pick<ChessPuzzlePayload, 'fen' | 'initialMove'>,
  playedLine: string[] = [],
) => {
  const chess = new Chess(payload.fen);
  if (payload.initialMove) {
    applyUciMove(chess, payload.initialMove);
  }
  playedLine.forEach((move) => applyUciMove(chess, move));
  return chess;
};
