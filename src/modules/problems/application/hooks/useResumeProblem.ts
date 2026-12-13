import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { getErrorStatus } from 'shared/lib/detailRouteNotFound';
import useSWR from 'swr';
import { practiceRepository } from '../../data-access';
import { onPracticeVerdict } from '../recent-submissions';

export function useResumeProblem(username?: string) {
  const { i18n } = useTranslation();
  const { data, error, mutate } = useSWR(
    username ? ['practice-resume', username, i18n.language] : null,
    () => practiceRepository.getResumeProblem(),
    {
      revalidateOnMount: true,
      revalidateOnFocus: true,
      revalidateOnReconnect: true,
      keepPreviousData: false,
      shouldRetryOnError: false,
      dedupingInterval: 500,
    },
  );

  useEffect(() => {
    if (!username) return;
    return onPracticeVerdict(username, () => void mutate());
  }, [username, mutate]);

  // Keep this account's cached row mounted during refreshes and transient failures.
  const status = getErrorStatus(error);
  if (!username || status === 401 || status === 403 || status === 404) return null;
  return data ?? null;
}
