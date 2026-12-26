import { useTranslation } from 'react-i18next';
import useSWR from 'swr';
import { individualRepository } from '../data-access';
import { journalKey } from './keys';

export const useJournal = (token: string) => {
  const { i18n } = useTranslation();
  return useSWR(journalKey(token, i18n.language), () => individualRepository.get(token), {
    revalidateOnFocus: true,
    revalidateOnReconnect: true,
    keepPreviousData: false,
    shouldRetryOnError: false,
  });
};
