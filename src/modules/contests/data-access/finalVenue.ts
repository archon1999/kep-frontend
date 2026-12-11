import type { FinalAction, FinalSeat } from '../domain/entities/final-seat';

const root = '/api/contests/507/venue';
export const finalVenueUrl = (path: string) => `${root}/${path}`;

export interface FinalIdentity {
  paired: boolean;
  code?: string;
  seat?: number;
  name?: string;
}

export async function readFinalIdentity(signal?: AbortSignal): Promise<FinalIdentity> {
  const response = await fetch(finalVenueUrl('identity'), {
    credentials: 'same-origin',
    cache: 'no-store',
    signal,
  });
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}

const csrfToken = () =>
  decodeURIComponent(
    document.cookie
      .split('; ')
      .find((entry) => entry.startsWith('csrftoken='))
      ?.slice(10) ?? '',
  );

export async function loadFinalRoster(): Promise<FinalSeat[]> {
  const response = await fetch(finalVenueUrl('roster'), {
    credentials: 'same-origin',
    cache: 'no-store',
  });
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}

export async function updateFinalSeat(
  row: FinalSeat,
  action: FinalAction,
  details: Record<string, string> = {},
) {
  const response = await fetch(finalVenueUrl('roster'), {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', 'X-CSRFToken': csrfToken() },
    body: JSON.stringify({ id: row.id, seat: row.seat, action, ...details }),
  });
  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.error || String(response.status));
  }
}

export async function claimFinalSeat(seat: number): Promise<boolean> {
  const token = document.cookie
    .split('; ')
    .find((entry) => entry.startsWith('csrftoken='))
    ?.slice(10);
  const response = await fetch(finalVenueUrl('claim'), {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', 'X-CSRFToken': decodeURIComponent(token ?? '') },
    body: JSON.stringify({ seat }),
  });
  return response.ok;
}
