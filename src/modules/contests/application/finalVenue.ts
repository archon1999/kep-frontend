import { useAuth } from 'app/providers/AuthProvider';
import useSWR from 'swr';
import {
  claimFinalSeat,
  finalVenueUrl,
  loadFinalRoster,
  readFinalIdentity,
  updateFinalSeat,
} from '../data-access/finalVenue';
import type { FinalSeat } from '../domain/entities/final-seat';
import { useContest } from './queries';

export { claimFinalSeat, readFinalIdentity, updateFinalSeat };
export type { FinalIdentity } from '../data-access/finalVenue';

export function useFinalRoster() {
  const { currentUser } = useAuth();
  return useSWR(
    currentUser?.isSuperuser ? ['revo507-roster', currentUser.id] : null,
    loadFinalRoster,
    { refreshInterval: 5000, revalidateOnFocus: true, revalidateOnReconnect: true },
  );
}
export function useFinalAdminPage() {
  const contest = useContest(507);
  const roster = useFinalRoster();
  return { contest, roster };
}

export const finalTicket = (row: FinalSeat) => finalVenueUrl('ticket/' + row.seat + '?v=' + row.id);
export const wallpaperDocument = finalVenueUrl('wallpaper');

export function downloadFinalWallpaper(neutral = false) {
  const link = document.createElement('a');
  link.href = finalVenueUrl(neutral ? 'wallpaper?neutral=1' : 'wallpaper');
  link.download = '';
  document.body.appendChild(link);
  link.click();
  link.remove();
}
