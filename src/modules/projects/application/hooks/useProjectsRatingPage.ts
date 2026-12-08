import { useAuth } from 'app/providers/AuthProvider';
import usePaginatedRouteState from 'shared/hooks/usePaginatedRouteState';
import useResolvedRoutePage from 'shared/hooks/useResolvedRoutePage';
import { stringParam } from 'shared/lib/queryParams';
import { useProjectsRating } from '../queries';

export const useProjectsRatingPage = () => {
  const { currentUser } = useAuth();
  const route = usePaginatedRouteState({
    defaults: { search: '' },
    schema: { search: stringParam() },
    initialPageSize: 10,
  });
  const search = route.state.search;
  const query = useProjectsRating({ ...route.pageParams, search: route.state.search });
  useResolvedRoutePage(query.isLoading || query.error ? undefined : query.data?.page);

  return {
    search,
    setSearch: (value: string) => route.patchFilters({ search: value }),
    query,
    currentUser,
    paginationModel: route.paginationModel,
    onPaginationModelChange: route.onPaginationModelChange,
  };
};
