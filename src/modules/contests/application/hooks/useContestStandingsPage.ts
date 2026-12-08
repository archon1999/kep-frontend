import { useEffect, useMemo, useRef } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useAuth } from 'app/providers/AuthProvider';
import { useDocumentTitle } from 'app/providers/DocumentTitleProvider';
import {
  isTransientContestError,
  useContest,
  useContestFilters,
  useContestProblems,
  useContestStandings,
} from 'modules/contests/application/queries';
import type { ContestDetail } from 'modules/contests/domain/entities/contest-detail.entity';
import { ContestStatus } from 'modules/contests/domain/entities/contest-status';
import usePaginatedRouteState from 'shared/hooks/usePaginatedRouteState';
import useResolvedRoutePage from 'shared/hooks/useResolvedRoutePage';
import { mergePinnedRows } from 'shared/lib/pinnedRows';
import { booleanFlagParam, stringParam } from 'shared/lib/queryParams';
import {
  contestantMatchesUsername,
  getStandingsRowId,
  normalizeUsername,
} from '../../domain/utils/standings';

const decodeRouteParam = (value?: string) => {
  if (!value) {
    return undefined;
  }

  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

const metadataInterval = (contest?: ContestDetail) => {
  if (!contest) return 30_000;
  const nextChange =
    contest.statusCode === ContestStatus.NotStarted ? contest.startTime : contest.finishTime;
  if (!nextChange || contest.statusCode === ContestStatus.Finished) return 120_000;
  const remaining = Date.parse(nextChange) - Date.now();
  if (!Number.isFinite(remaining)) return 30_000;
  return Math.min(120_000, Math.max(5_000, remaining + 1_000));
};

export const useContestStandingsPage = () => {
  const { id, username: participantParam } = useParams<{ id: string; username?: string }>();
  const contestId = id ? Number(id) : undefined;
  const { currentUser } = useAuth();
  const canSelectFinalists = Boolean(currentUser?.isSuperuser);
  const canModerate = canSelectFinalists && Boolean(currentUser?.isStaff);
  const [searchParams] = useSearchParams();
  const participantUsername = useMemo(() => decodeRouteParam(participantParam), [participantParam]);
  const normalizedParticipantUsername = normalizeUsername(participantUsername);

  const {
    data: contest,
    isLoading: isContestLoading,
    error: contestError,
    mutate: refreshContest,
  } = useContest(contestId, {
    refreshInterval: metadataInterval,
  });
  const canLoadContestProblems = Boolean(
    contest?.canViewProblems && contest.statusCode !== ContestStatus.NotStarted,
  );
  const { data: contestProblems = [], mutate: refreshProblems } = useContestProblems(
    contestId,
    {
      refreshInterval: 120_000,
    },
    canLoadContestProblems,
  );
  const { data: contestFilters = [] } = useContestFilters(contestId);
  useDocumentTitle(
    contest?.title ? 'pageTitles.contestStandings' : undefined,
    contest?.title
      ? {
          contestTitle: contest.title,
        }
      : undefined,
  );

  const {
    state,
    patchFilters: onFiltersChange,
    resetFilters: onClearFilters,
    paginationModel,
    onPaginationModelChange,
    pageParams,
    setPage,
  } = usePaginatedRouteState({
    defaults: {
      selectedFilter: '',
      contestantSearch: '',
      followingOnly: false,
      officialOnly: true,
    },
    schema: {
      selectedFilter: {
        ...stringParam(),
        param: 'filter',
      },
      contestantSearch: { ...stringParam(), param: 'search' },
      followingOnly: {
        ...booleanFlagParam(),
        param: 'following',
      },
      officialOnly: {
        ...booleanFlagParam(),
        serialize: (value) => (value ? '1' : '0'),
        param: 'official',
      },
    },
  });
  const selectedFilter = state.selectedFilter;
  const search = state.contestantSearch.trim();
  const followingOnly = state.followingOnly;
  const officialOnly = state.officialOnly;
  const activeFiltersCount =
    Number(Boolean(selectedFilter)) +
    Number(followingOnly) +
    Number(!officialOnly) +
    Number(Boolean(search));
  const shouldAutoLocateParticipant =
    !search &&
    Boolean(participantUsername) &&
    !searchParams.has('page') &&
    !searchParams.has('pageSize');

  const {
    data: standings,
    isLoading,
    error: sectionError,
    mutate: refreshStandings,
  } = useContestStandings(
    contestId,
    {
      page: shouldAutoLocateParticipant ? undefined : pageParams.page,
      pageSize: shouldAutoLocateParticipant ? undefined : pageParams.pageSize,
      filter: selectedFilter || null,
      following: followingOnly,
      official: officialOnly,
      search: search || undefined,
      participant: search ? undefined : participantUsername,
      pinCurrentUser: Boolean(currentUser?.username) && !search,
    },
    contest?.statusCode === ContestStatus.Already ? 30_000 : 120_000,
    canModerate,
  );

  useEffect(() => {
    const now = Date.now();
    const boundary = [contest?.freezeAt, contest?.unfreezeAt]
      .map((value) => (value ? Date.parse(value) : 0))
      .filter((value) => value > now)
      .sort((a, b) => a - b)[0];
    if (!boundary || boundary - now > 2_147_000_000) return;
    const timer = window.setTimeout(
      () => {
        void Promise.allSettled([refreshContest(), refreshStandings(), refreshProblems()]);
      },
      boundary - now + 100,
    );
    return () => window.clearTimeout(timer);
  }, [
    contest?.freezeAt,
    contest?.unfreezeAt,
    contest?.standingsFrozen,
    refreshContest,
    refreshProblems,
    refreshStandings,
  ]);

  const contestants = useMemo(
    () =>
      mergePinnedRows(standings?.data ?? [], standings?.pinnedRows, (row) =>
        getStandingsRowId(row),
      ),
    [standings?.data, standings?.pinnedRows],
  );
  const participantTarget = useMemo(() => {
    if (search || !normalizedParticipantUsername) {
      return null;
    }

    const rowIndex = contestants.findIndex((contestant) =>
      contestantMatchesUsername(contestant, normalizedParticipantUsername),
    );
    if (rowIndex < 0) {
      return null;
    }

    return {
      rowId: getStandingsRowId(contestants[rowIndex]),
      rowIndex,
    };
  }, [contestants, normalizedParticipantUsername, search]);

  const rowCountRef = useRef(-1);
  const total = useMemo(() => {
    if (standings?.total !== undefined) {
      rowCountRef.current = standings.total;
    }

    return rowCountRef.current;
  }, [standings?.total]);

  useEffect(() => {
    if (!shouldAutoLocateParticipant || !standings?.page || standings.page === pageParams.page) {
      return;
    }

    setPage(standings.page);
  }, [pageParams.page, setPage, shouldAutoLocateParticipant, standings?.page]);

  useResolvedRoutePage(
    isLoading || sectionError || shouldAutoLocateParticipant ? undefined : standings?.page,
  );

  const keepContest = Boolean(contest && isTransientContestError(contestError));
  const keepStandings = Boolean(standings && isTransientContestError(sectionError));

  return {
    contestId,
    contest,
    isContestLoading,
    error: (!keepContest && contestError) || (!keepStandings && sectionError),
    showingPreviousResults: keepContest || keepStandings,
    refresh: () => Promise.allSettled([refreshContest(), refreshStandings()]),
    contestProblems,
    contestFilters,
    selectedFilter,
    contestantSearch: state.contestantSearch,
    followingOnly,
    officialOnly,
    activeFiltersCount,
    participantUsername,
    participantTarget,
    standingsPage: standings?.page,
    contestants,
    total,
    isLoading,
    paginationModel,
    onPaginationModelChange,
    currentUsername: currentUser?.username,
    canModerate,
    canSelectFinalists,
    onFiltersChange,
    onClearFilters,
  };
};
export type ContestStandingsPageModel = ReturnType<typeof useContestStandingsPage>;
