import { useTranslation } from 'react-i18next';
import { yearRecapClient } from 'modules/users/data-access/api/yearRecap.client';
import useSWR from 'swr';

function usePersonalRecap<T extends { username: string; final: boolean }>(
  username: string | undefined,
  view: string,
  fetch: () => Promise<T>,
) {
  const { i18n } = useTranslation();
  const key = username && ['year-recap-2026', username, i18n.language, view];
  const result = useSWR(
    key,
    async () => {
      const data = await fetch();
      if (!username || data.username !== username) throw new Error('Recap owner changed');
      return data;
    },
    {
      keepPreviousData: false,
      shouldRetryOnError: false,
      refreshInterval: (data) => (data && !data.final ? 120000 : 0),
    },
  );
  return {
    ...result,
    data: username && result.data?.username === username ? result.data : undefined,
  };
}

export const useRecapSummary = (username: string) =>
  usePersonalRecap(username, 'summary', yearRecapClient.summary);
export const useYearRecap = (username?: string) =>
  usePersonalRecap(username, 'details', yearRecapClient.details);
