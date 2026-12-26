import { useTranslation } from 'react-i18next';
import useSWR from 'swr';
import { individualRepository } from '../data-access';
import { assessmentsKey, journalKey } from './keys';

export const useJournal = (token: string) => {
  const { i18n } = useTranslation();
  return useSWR(journalKey(token, i18n.language), () => individualRepository.get(token), {
    revalidateOnFocus: true,
    revalidateOnReconnect: true,
    keepPreviousData: false,
    shouldRetryOnError: false,
  });
};

export const useAssignedTests = (token: string, username?: string) => {
  const { i18n } = useTranslation();
  return useSWR(
    username ? assessmentsKey(token, username, i18n.language) : null,
    () => individualRepository.tests(token),
    {
      shouldRetryOnError: false,
      keepPreviousData: false,
      dedupingInterval: 0,
      revalidateOnFocus: true,
      refreshInterval: 60000,
    },
  );
};
