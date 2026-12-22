import { getCsrfToken } from 'shared/api/http/csrf';
import type { FinalResults } from '../domain/entities/final-awards';

const url = '/api/contests/507/winners';

export async function fetchFinalAwards(): Promise<FinalResults> {
  const response = await fetch(url, { credentials: 'same-origin', cache: 'no-store' });
  if (!response.ok)
    throw Object.assign(new Error(String(response.status)), { status: response.status });
  return response.json();
}

export async function saveFinalAward(key: string, winner: number | null, previous: number | null) {
  const response = await fetch(url, {
    method: 'POST',
    credentials: 'same-origin',
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json', 'X-CSRFToken': getCsrfToken() ?? '' },
    body: JSON.stringify({ key, winner, previous }),
  });
  if (!response.ok) throw new Error(String(response.status));
}
