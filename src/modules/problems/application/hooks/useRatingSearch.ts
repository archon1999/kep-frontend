import { useState } from 'react';
import { useUserProblemsRating } from 'modules/problems/application/queries';
import { useUsersList } from 'modules/users/application/queries';
import useDebouncedValue from 'shared/hooks/useDebouncedValue';
import { isNotFoundError } from 'shared/lib/detailRouteNotFound';

export function useRatingSearch(active: boolean) {
  const [input, setInput] = useState('');
  const [username, select] = useState<string | null>(null);
  const text = input.trim();
  const debounced = useDebouncedValue(text, 300);
  const searching = active && !username && text.length >= 2;
  const enabled = searching && debounced === text;
  const users = useUsersList(enabled ? { search: debounced, page: 1, pageSize: 8 } : null);
  const rating = useUserProblemsRating(active && username ? username : undefined);
  return {
    username,
    input,
    select,
    rating,
    missing: isNotFoundError(rating.error),
    setInput: (value: string) => {
      setInput(value);
      if (value !== username) select(null);
    },
    options:
      enabled && !users.error && !users.isLoading
        ? (users.data?.data.map((user) => user.username) ?? [])
        : [],
    searching,
    loading: searching && (!enabled || users.isLoading),
    error: enabled && users.error,
  };
}
