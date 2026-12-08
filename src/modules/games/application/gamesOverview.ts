import { type GameId, type GamesLeaderboard, gameIds } from '../domain/entities/games.types.ts';
import { type ScoreStorage, bestKey, storedScore } from './scorePersistence.ts';

export type GamesOverview = {
  playedCount: number;
  bestByGame: Partial<Record<GameId, number>>;
  unavailable: GameId[];
};

export const emptyOverview = (): GamesOverview => ({
  playedCount: 0,
  bestByGame: {},
  unavailable: [],
});

export const guestOverview = (storage: ScoreStorage): GamesOverview => {
  const result = emptyOverview();
  for (const id of gameIds) {
    const best = storedScore(storage, bestKey(id, 'guest'));
    if (best > 0) {
      result.bestByGame[id] = best;
      result.playedCount++;
    }
  }
  return result;
};

export const loadGamesOverview = async (
  username: string,
  leaderboard: (id: GameId) => Promise<GamesLeaderboard>,
): Promise<GamesOverview> => {
  const responses = await Promise.allSettled(gameIds.map(leaderboard));
  const result = emptyOverview();
  for (const [index, response] of responses.entries()) {
    const id = gameIds[index];
    if (response.status === 'rejected') {
      result.unavailable.push(id);
      continue;
    }
    const player = response.value.currentUser;
    if (player?.username === username) {
      result.playedCount++;
      result.bestByGame[id] = player.score;
    }
  }
  if (result.unavailable.length === gameIds.length) throw new Error('Game scores unavailable');
  return result;
};
