import { useAuth } from 'app/providers/AuthProvider';
import useSWR from 'swr';
import { labsRepository } from '../data-access';
import { active } from '../domain';
import { labKey } from './keys';

export function useLabs() {
  const { currentUser } = useAuth();
  return useSWR(labKey(currentUser?.username), () => labsRepository.get(), {
    refreshInterval: (data) => (data?.runs.some((run) => active(run.state)) ? 1500 : 25000),
    revalidateOnFocus: true,
    shouldRetryOnError: false,
  });
}
export function useShot(id?: number) {
  const { currentUser } = useAuth();
  return useSWR(
    id && currentUser ? ['labs-shot', currentUser.username, id] : null,
    () => labsRepository.photo(Number(id)),
    { shouldRetryOnError: false },
  );
}
