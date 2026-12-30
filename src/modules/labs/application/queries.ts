import { useTranslation } from 'react-i18next';
import { useAuth } from 'app/providers/AuthProvider';
import useSWR from 'swr';
import useSWRInfinite from 'swr/infinite';
import { labsRepository } from '../data-access';
import { type AIUsagePage, type HistoryPage, type Workspace, active } from '../domain';
import { labKey } from './keys';

export function useCourse() {
  const { currentUser } = useAuth();
  const { i18n } = useTranslation();
  const lang = i18n.language.slice(0, 2);
  return useSWR(
    currentUser ? ['labs-course-v2', currentUser.username, lang] : null,
    () => labsRepository.course(['uz', 'ru', 'en'].includes(lang) ? lang : 'uz'),
    { revalidateOnFocus: false, shouldRetryOnError: false },
  );
}

export function useLeaders(data: Workspace) {
  const { currentUser } = useAuth();
  return useSWR(
    currentUser
      ? [
          'labs-leaders',
          currentUser.username,
          data.completed.length,
          data.tickets.filter((t) => t.done).length,
        ]
      : null,
    () => labsRepository.leaders(),
    { refreshInterval: 60000, shouldRetryOnError: false },
  );
}

export function useLabs() {
  const { currentUser } = useAuth();
  return useSWR(labKey(currentUser?.username), () => labsRepository.get(), {
    refreshInterval: (data) => (data?.runs.some((run) => active(run.state)) ? 1500 : 25000),
    revalidateOnFocus: true,
    shouldRetryOnError: false,
  });
}
export function useAttempts(workspace: Workspace, task: string, runId: number) {
  const { currentUser } = useAuth();
  const recent = workspace.runs.filter((r) => r.task === task);
  const first = recent[0];
  const viewKey = [
    currentUser?.username,
    workspace.repository,
    task,
    workspace.runs[0]?.id,
    first?.id,
    first?.state,
  ];
  const pageHistory = workspace.runs.length >= 20;
  const { data, error, isValidating, setSize, mutate } = useSWRInfinite<HistoryPage>(
    (n: number, prev: HistoryPage | null) =>
      !currentUser || !pageHistory || (n > 0 && !prev?.next)
        ? null
        : ['labs-history', ...viewKey, prev?.next || 0],
    (key: unknown[]) => labsRepository.history(task, Number(key[key.length - 1]) || undefined),
    { shouldRetryOnError: false, revalidateFirstPage: false, revalidateOnFocus: false },
  );
  const pages = pageHistory ? data : undefined;
  const runs = pages ? pages.flatMap((p) => p.runs) : recent;
  const selected = runId ? runs.find((r) => r.id === runId) : runs[0];
  const pin = pageHistory && runId > 0 && !selected && !!currentUser;
  const pinned = useSWR(
    pin ? ['labs-pinned', ...viewKey, runId] : null,
    () => labsRepository.history(task, undefined, runId),
    { shouldRetryOnError: false, revalidateOnFocus: false },
  );
  const chosen = selected || (pin ? (pinned.data?.selected ?? undefined) : undefined);
  const loading = !chosen && pageHistory && (!pages || (pin && !pinned.data));
  const unavailable = !!(error || (pin && pinned.error));
  return {
    runs,
    current: chosen,
    loading: loading && !unavailable,
    unavailable,
    more: !!pages?.[pages.length - 1]?.next,
    fetching: isValidating,
    loadMore: () => void setSize((n) => n + 1),
    retry: () => {
      if (error) void mutate();
      if (pin && pinned.error) void pinned.mutate();
    },
  };
}

export function useShot(id?: number) {
  const { currentUser } = useAuth();
  return useSWR(
    id && currentUser ? ['labs-shot', currentUser.username, id] : null,
    () => labsRepository.photo(Number(id)),
    { shouldRetryOnError: false },
  );
}

export function useAIUsage(before?: number) {
  const { currentUser } = useAuth();
  return useSWR<AIUsagePage>(
    currentUser ? ['labs-ai-usage', currentUser.username, before ?? 0] : null,
    () => labsRepository.aiUsage(before),
    {
      revalidateOnMount: true,
      refreshInterval: (page) => (page?.summary.active ? 2500 : 30000),
      dedupingInterval: 1000,
      shouldRetryOnError: false,
    },
  );
}
