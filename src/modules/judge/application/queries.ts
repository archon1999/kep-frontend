import useSWR from 'swr';
import { judgeRepository as repo } from '../data-access';
import { judgeKey } from './keys';

const options = { suspense: false, shouldRetryOnError: false };
export const useTeams = (user?: string) =>
  useSWR(judgeKey(user, 'teams'), () => repo.teams(), options);
export const useBoard = (user: string | undefined, id: number) =>
  useSWR(judgeKey(user, 'board', id), () => repo.board(id), options);
export const useItem = (user: string | undefined, id: number) =>
  useSWR(judgeKey(user, 'item', id), () => repo.item(id), {
    ...options,
    revalidateOnFocus: true,
    revalidateOnReconnect: true,
    dedupingInterval: 2000,
    refreshInterval: (data) =>
      ['queued', 'running'].includes(data?.validation.status ?? '') ? 2200 : 0,
  });
export const useLibrary = (user: string | undefined, id: number) =>
  useSWR(judgeKey(user, 'library', id), () => repo.library(id), options);
export const useCatalogSearch = (user: string, id: number, query: string, language: string) =>
  useSWR(
    query ? ['judge', user, 'catalog', id, query, language] : null,
    () => repo.searchCatalog(id, query),
    options,
  );
export const useMembers = (user: string | undefined, id: number) =>
  useSWR(judgeKey(user, 'members', id), () => repo.members(id), options);
