import { useEffect, useState } from 'react';
import useSWR from 'swr';
import { gamesRepository } from '../data-access';
import type { GamesLeaderboard, LeaderboardId } from '../domain';
import {
  type GamesOverview,
  emptyOverview,
  guestOverview,
  loadGamesOverview,
} from './gamesOverview';
import { gamesKeys } from './keys';
import { useGuestScoreClaim } from './useGuestScoreClaim';

export type { GamesOverview } from './gamesOverview';

const readGuestOverview = () => {
  try {
    return guestOverview(window.localStorage);
  } catch {
    return emptyOverview();
  }
};

export const useGamesOverview = (username?: string) => {
  useGuestScoreClaim(username);
  const [local, setLocal] = useState(() => (username ? emptyOverview() : readGuestOverview()));
  useEffect(() => {
    if (username) return;
    const refresh = () => setLocal(readGuestOverview());
    const onStorage = (event: StorageEvent) => {
      if (!event.key || event.key.startsWith('kep-games:best:')) refresh();
    };
    refresh();
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [username]);

  const result = useSWR<GamesOverview>(
    username ? gamesKeys.overview(username) : null,
    () => loadGamesOverview(username ?? '', (id) => gamesRepository.leaderboard(id)),
    { revalidateOnFocus: false, refreshInterval: 60_000 },
  );
  return { ...result, data: username ? (result.data ?? emptyOverview()) : local };
};

export const useGamesLeaderboard = (id: LeaderboardId) =>
  useSWR<GamesLeaderboard>(gamesKeys.leaderboard(id), () => gamesRepository.leaderboard(id), {
    revalidateOnFocus: false,
    refreshInterval: 60_000,
  });
