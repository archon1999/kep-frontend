import { useAuth } from 'app/providers/AuthProvider';
import useSWR from 'swr';
import { fetchFinalAwards } from '../data-access/finalAwards';
import { useContest } from './queries';

export { saveFinalAward } from '../data-access/finalAwards';

export function useFinalAwards() {
  const { currentUser, isAuthLoading } = useAuth();
  const scope = currentUser?.isSuperuser ? String(currentUser.id) : 'public';
  return useSWR(isAuthLoading ? null : ['final-507-awards', scope], fetchFinalAwards, {
    keepPreviousData: false,
    refreshInterval: 30_000,
    shouldRetryOnError: (error) => error?.status !== 403,
  });
}

export function useFinalWinnersPage() {
  const contest = useContest(507);
  const awards = useFinalAwards();
  return { contest, awards };
}
