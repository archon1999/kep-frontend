import { useTranslation } from 'react-i18next';
import { yearRecapClient } from 'modules/users/data-access/api/yearRecap.client';
import useSWR from 'swr';

function useProfileRecap<T extends { username: string; final: boolean }>(
  username: string | undefined,
  view: string,
  fetch: (target: string) => Promise<T>,
) {
  const { i18n } = useTranslation();
  const matches = (name?: string) =>
    Boolean(name && username && name.toLowerCase() === username.toLowerCase());
  const key = username && ['year-recap-2026', username, i18n.language, view];
  const result = useSWR(
    key,
    async () => {
      if (!username) throw new Error('Missing recap name');
      const data = await fetch(username);
      if (!matches(data.username)) throw new Error('Recap owner changed');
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
    data: !result.error && matches(result.data?.username) ? result.data : undefined,
  };
}

export const useRecapSummary = (username: string) =>
  useProfileRecap(username, 'summary', yearRecapClient.summary);
export const useYearRecap = (username?: string) =>
  useProfileRecap(username, 'details', yearRecapClient.details);
