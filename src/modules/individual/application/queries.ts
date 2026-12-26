import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useProjectUserRating } from 'modules/projects/application/queries';
import useSWR from 'swr';
import { individualRepository } from '../data-access';
import { type Journal, withGoalProgress } from '../domain';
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

export function useJournalProgress(journal: Journal, token: string, username?: string) {
  const tests = useAssignedTests(token, username);
  const projectsGoal = journal.entries.some((entry) =>
    entry.tasks.some((task) => task.goal?.kind === 'projects'),
  );
  const { data: rating } = useProjectUserRating(projectsGoal ? journal.username : undefined);
  const entries = useMemo(
    () => withGoalProgress(journal.entries, rating?.completedProjects, tests.data?.tests),
    [journal.entries, rating?.completedProjects, tests.data],
  );
  return { tests, entries };
}
