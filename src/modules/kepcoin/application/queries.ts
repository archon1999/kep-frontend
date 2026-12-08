import { useTranslation } from 'react-i18next';
import useSWR from 'swr';
import { HttpKepcoinRepository } from '../data-access/repository/http.kepcoin.repository';
import type {
  AccountConnectionsResponse,
  KepcoinEarnHistoryItem,
  KepcoinHistoryResponse,
  KepcoinSpendHistoryItem,
  KepcoinSummary,
  TaskCategoriesResponse,
} from '../domain/entities/kepcoin.entity';

const repository = new HttpKepcoinRepository();

export const useDailyTasks = (username: string | undefined, language: string, open: boolean) =>
  useSWR(username ? ['daily-tasks', username, language] : null, () => repository.getDailyTasks(), {
    revalidateOnFocus: true,
    refreshInterval: open ? 20_000 : 0,
  });

export const useKepcoinSummary = () =>
  useSWR<KepcoinSummary>(['kepcoin-summary'], () => repository.getSummary(), {
    revalidateOnFocus: false,
  });

export const useKepcoinEarnHistory = (page: number, pageSize: number, enabled = true) => {
  const { i18n } = useTranslation();
  return useSWR<KepcoinHistoryResponse<KepcoinEarnHistoryItem>>(
    enabled ? ['kepcoin-earns', i18n.language, page, pageSize] : null,
    () => repository.getEarnHistory({ page, pageSize }),
    { keepPreviousData: true },
  );
};

export const useKepcoinSpendHistory = (page: number, pageSize: number, enabled = true) => {
  const { i18n } = useTranslation();
  return useSWR<KepcoinHistoryResponse<KepcoinSpendHistoryItem>>(
    enabled ? ['kepcoin-spends', i18n.language, page, pageSize] : null,
    () => repository.getSpendHistory({ page, pageSize }),
    { keepPreviousData: true },
  );
};

export const useTaskCategories = (enabled = true) => {
  const { i18n } = useTranslation();
  return useSWR<TaskCategoriesResponse>(
    enabled ? ['kepcoin-task-categories', i18n.language] : null,
    () => repository.getTaskCategories(),
    { revalidateOnFocus: false },
  );
};

export const useAccountConnections = (enabled = true) =>
  useSWR<AccountConnectionsResponse>(
    enabled ? ['kepcoin-account-connections'] : null,
    () => repository.getAccountConnections(),
    {
      revalidateOnFocus: false,
    },
  );
