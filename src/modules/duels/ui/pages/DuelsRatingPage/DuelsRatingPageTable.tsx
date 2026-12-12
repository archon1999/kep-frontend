import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { useBreakpoints } from 'app/providers/BreakpointsProvider';
import { useDuelsRatingPage } from 'modules/duels/application/hooks/useDuelsRatingPage';
import DuelParticipant from 'modules/duels/ui/shared/components/DuelParticipant';
import DuelRecord from 'modules/duels/ui/shared/components/DuelRecord';
import { mapDuelsRatingPageTableRows } from 'modules/duels/ui/shared/helpers/duels-rating';
import MobileLeaderboardUser from 'modules/users/ui/shared/components/MobileLeaderboardUser';
import ContestsRatingChip from 'shared/components/rating/ContestsRatingChip';
import LeaderboardRank, {
  leaderboardRankColumnWidth,
} from 'shared/components/rating/LeaderboardRank';
import MobileLeaderboardList from 'shared/components/rating/MobileLeaderboardList';
import {
  ListFeedback,
  ListLoadError,
  RouteListPagination,
} from 'shared/components/sections/common/FramedListPage';
import { mergePinnedRows } from 'shared/lib/pinnedRows';

const DuelsRatingPageTable = () => {
  const {
    currentUser,
    paginationModel,
    onPaginationModelChange,
    ratingPage,
    isLoading,
    rowCount,
    error,
    retry,
  } = useDuelsRatingPage();
  const { t, i18n } = useTranslation();
  const { down } = useBreakpoints();
  const compact = down('md');
  const rows = useMemo(
    () =>
      mapDuelsRatingPageTableRows(
        mergePinnedRows(ratingPage?.data ?? [], ratingPage?.pinnedRows, (row) => row.user.username),
      ),
    [ratingPage?.data, ratingPage?.pinnedRows],
  );
  if (error) return <ListLoadError message={t('duels.error')} onRetry={() => void retry()} />;

  if (compact) {
    const metric = (value: number, color: string) => (
      <Typography variant="metric" color={color} sx={{ fontSize: 21 }}>
        {value.toLocaleString(i18n.language)}
      </Typography>
    );

    return (
      <MobileLeaderboardList
        rows={rows.map((row) => ({
          id: row.id,
          username: row.username,
          current: row.username === currentUser?.username,
          identity: (
            <MobileLeaderboardUser
              rank={row.rowIndex}
              username={row.username}
              avatar={row.avatar}
              subtitle={
                row.contestsRating != null && (
                  <Stack
                    direction="row"
                    alignItems="center"
                    gap={0.5}
                    title={t('duels.table.contestsRating')}
                  >
                    <ContestsRatingChip title={row.contestsRatingTitle} imgSize={18} />
                    <Typography variant="metric" color="text.secondary" sx={{ fontSize: 14 }}>
                      {row.contestsRating.toLocaleString(i18n.language)}
                    </Typography>
                  </Stack>
                )
              }
            />
          ),
          main: { label: t('duels.table.wins'), value: metric(row.wins, 'success.main') },
          details: [
            { label: t('duels.table.duels'), value: metric(row.duels, 'text.primary') },
            { label: t('duels.table.draws'), value: metric(row.draws, 'text.secondary') },
            { label: t('duels.table.losses'), value: metric(row.losses, 'error.main') },
          ],
        }))}
        rowCount={rowCount}
        loading={isLoading}
        paginationModel={paginationModel}
        onPaginationModelChange={onPaginationModelChange}
        routePagination
        emptyTitle={t('common.dataGrid.noRows.duelsRating')}
      />
    );
  }

  return (
    <Box data-list-start className="kep-duels-rating">
      <TableContainer sx={{ overflowX: 'auto' }}>
        <Table aria-label={t('duels.ratingTitle')} sx={{ minWidth: 680 }}>
          <TableHead>
            <TableRow>
              <TableCell
                align="right"
                sx={{
                  width: leaderboardRankColumnWidth,
                  px: 1,
                }}
              >
                {t('duels.table.place')}
              </TableCell>
              <TableCell>{t('duels.table.username')}</TableCell>
              <TableCell>{t('duels.table.contestsRating')}</TableCell>
              <TableCell align="center">{t('duels.table.duels')}</TableCell>
              <TableCell sx={{ width: 200 }}>{t('duels.table.record')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading
              ? Array.from({ length: paginationModel.pageSize }, (_, i) => (
                  <TableRow key={i} sx={{ height: 88 }}>
                    <TableCell align="right" sx={{ px: 1 }}>
                      <Skeleton width={26} sx={{ ml: 'auto' }} />
                    </TableCell>
                    <TableCell>
                      <Skeleton width="80%" height={42} />
                    </TableCell>
                    <TableCell>
                      <Skeleton width={100} />
                    </TableCell>
                    <TableCell>
                      <Skeleton width={40} />
                    </TableCell>
                    <TableCell>
                      <Skeleton width="90%" height={24} />
                    </TableCell>
                  </TableRow>
                ))
              : rows.map((row) => (
                  <TableRow
                    key={row.id}
                    hover
                    sx={{
                      height: 88,
                      bgcolor:
                        row.username === currentUser?.username ? 'action.selected' : undefined,
                    }}
                  >
                    <TableCell align="right" sx={{ px: 1 }}>
                      <LeaderboardRank rank={row.rowIndex} />
                    </TableCell>
                    <TableCell sx={{ minWidth: 200, py: 1.5 }}>
                      <DuelParticipant player={{ username: row.username, avatar: row.avatar }} />
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" gap={1} alignItems="center">
                        <ContestsRatingChip title={row.contestsRatingTitle} imgSize={24} />
                        <Typography variant="metric" sx={{ fontSize: 19 }}>
                          {row.contestsRating?.toLocaleString(i18n.language) ?? '—'}
                        </Typography>
                      </Stack>
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="metric" sx={{ fontSize: 20 }}>
                        {row.duels.toLocaleString(i18n.language)}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ pr: { xs: 1, sm: 2 }, pl: 1 }}>
                      <DuelRecord wins={row.wins} losses={row.losses} draws={row.draws} />
                    </TableCell>
                  </TableRow>
                ))}
          </TableBody>
        </Table>
      </TableContainer>
      {!isLoading && (
        <ListFeedback
          loading={false}
          empty={!rows.length}
          emptyTitle={t('common.dataGrid.noRows.duelsRating')}
          emptyMessage=""
          errorMessage={t('duels.error')}
          kind="competitions"
        />
      )}
      <Box sx={{ borderBottom: '1px solid var(--kep-line)' }}>
        <RouteListPagination
          page={paginationModel.page + 1}
          count={Math.ceil(rowCount / paginationModel.pageSize)}
          disabled={isLoading}
          onChange={(page) => onPaginationModelChange({ ...paginationModel, page: page - 1 })}
        />
      </Box>
    </Box>
  );
};
export default DuelsRatingPageTable;
