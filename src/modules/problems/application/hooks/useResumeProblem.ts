import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import useSWR from 'swr';
import { practiceRepository } from '../../data-access';
import { onPracticeVerdict } from '../recent-submissions';

export function useResumeProblem(username?: string) {
  const { i18n } = useTranslation();
  const { data, error, mutate, isValidating } = useSWR(
    username ? ['practice-resume', username, i18n.language] : null,
    () => practiceRepository.getResumeProblem(),
    {
      revalidateOnMount: true,
      revalidateOnFocus: true,
      keepPreviousData: false,
      shouldRetryOnError: false,
      dedupingInterval: 500,
    },
  );

  useEffect(() => {
    if (!username) return;
    return onPracticeVerdict(username, () => void mutate());
  }, [username, mutate]);

  return username && !error && !isValidating ? data : null;
}
