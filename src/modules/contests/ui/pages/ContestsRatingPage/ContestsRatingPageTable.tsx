import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Stack, Typography } from '@mui/material';
import {
  DataGrid,
  GridColDef,
  GridPaginationModel,
  GridSortModel,
  GridValidRowModel,
} from '@mui/x-data-grid';
import { useBreakpoints } from 'app/providers/BreakpointsProvider';
import { ContestRatingRow } from 'modules/contests/domain/entities/contest-rating.entity';
import ContestantView from 'modules/contests/ui/shared/components/ContestantView';
import MobileLeaderboardUser from 'modules/users/ui/shared/components/MobileLeaderboardUser';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import { RouteDataGridListPagination } from 'shared/components/pagination/DataGridListPagination';
import ContestsRatingChip from 'shared/components/rating/ContestsRatingChip';
import LeaderboardRank, {
  leaderboardRankColumnWidth,
} from 'shared/components/rating/LeaderboardRank';
import MobileLeaderboardList from 'shared/components/rating/MobileLeaderboardList';
import useStableGridRowCount from 'shared/hooks/useStableGridRowCount';
import { rowMatchesUsername } from 'shared/lib/pinnedRows';

export type ContestsRatingPageRow = GridValidRowModel & ContestRatingRow;

type ContestsRatingPageTableProps = {
  rows: ContestsRatingPageRow[];
  rowCount: number;
  loading: boolean;
  paginationModel: GridPaginationModel;
  onPaginationModelChange: (model: GridPaginationModel) => void;
  sortModel: GridSortModel;
  onSortModelChange: (model: GridSortModel) => void;
  currentUsername?: string;
};

const ContestsRatingPageTable = ({
  rows,
  rowCount,
  loading,
  paginationModel,
  onPaginationModelChange,
  sortModel,
  onSortModelChange,
  currentUsername,
}: ContestsRatingPageTableProps) => {
  const { t } = useTranslation();
  const { down } = useBreakpoints();
  const compact = down(1040);
  const stableRowCount = useStableGridRowCount(rowCount, loading);

  const columns: GridColDef<ContestsRatingPageRow>[] = useMemo(
    () => [
      {
        field: 'rowIndex',
        headerName: t('contests.rating.columns.place'),
        width: leaderboardRankColumnWidth,
        headerAlign: 'right',
        align: 'right',
        sortable: false,
        renderCell: ({ row }) => <LeaderboardRank rank={row.rowIndex} />,
      },
      {
        field: 'username',
        headerName: t('contests.rating.columns.user'),
        flex: 1.3,
        minWidth: 220,
        sortable: false,
        renderCell: ({ row }) => <ContestantView contestant={row} imgSize={28} />,
      },
      {
        field: 'rating',
        headerName: t('contests.rating.columns.rating'),
        flex: 1,
        minWidth: 200,
        sortable: true,
        renderCell: ({ row }) => (
          <Stack direction="row" spacing={1.25} alignItems="center">
            <ContestsRatingChip title={row.ratingTitle} imgSize={28} />
            <Stack direction="row" spacing={0.5} alignItems="center" flexWrap="wrap">
              <Typography variant="metric" color="primary.main" sx={{ fontSize: 22 }}>
                {row.rating ?? '--'}
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ textTransform: 'capitalize' }}
              >
                {row.ratingTitle}
              </Typography>
            </Stack>
          </Stack>
        ),
      },
      {
        field: 'max_rating',
        headerName: t('contests.rating.columns.maxRating'),
        flex: 1,
        minWidth: 200,
        sortable: true,
        renderCell: ({ row }) => (
          <Stack direction="row" spacing={1.25} alignItems="center">
            <ContestsRatingChip title={row.maxRatingTitle ?? row.ratingTitle} imgSize={24} />
            <Stack direction="row" spacing={0.5} alignItems="center" flexWrap="wrap">
              <Typography variant="metric" sx={{ fontSize: 22 }}>
                {row.maxRating ?? '--'}
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ textTransform: 'capitalize' }}
              >
                {row.maxRatingTitle ?? '--'}
              </Typography>
            </Stack>
          </Stack>
        ),
      },
      {
        field: 'contestants_count',
        headerName: t('contests.rating.columns.contests'),
        flex: 0.7,
        minWidth: 160,
        sortable: true,
        headerAlign: 'right',
        align: 'right',
        renderCell: ({ row }) => (
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            justifyContent="flex-end"
            width="100%"
          >
            <IconifyIcon icon="mdi:podium" sx={{ fontSize: 18, color: 'text.secondary' }} />
            <Typography variant="subtitle2" fontWeight={700}>
              {row.contestantsCount}
            </Typography>
          </Stack>
        ),
      },
    ],
    [t],
  );

  if (compact) {
    const metrics = [
      { field: 'rating', label: t('contests.rating.columns.rating') },
      { field: 'max_rating', label: t('contests.rating.columns.maxRating') },
      { field: 'contestants_count', label: t('contests.rating.columns.contests') },
    ];
    const primary = metrics.find((metric) => metric.field === sortModel[0]?.field) ?? metrics[0];

    return (
      <MobileLeaderboardList
        rows={rows.map((row) => {
          const entry = ({ field, label }: (typeof metrics)[number]) => {
            const peak = field === 'max_rating';
            const count = field === 'contestants_count';
            const title = peak ? row.maxRatingTitle : row.ratingTitle;
            const value = count ? row.contestantsCount : peak ? row.maxRating : row.rating;
            return {
              label,
              value: (
                <Stack direction="row" alignItems="center" gap={0.75}>
                  {!count && title && <ContestsRatingChip title={title} imgSize={21} />}
                  <Typography
                    variant="metric"
                    color={field === primary.field ? 'primary.main' : 'text.primary'}
                    sx={{ fontSize: 21 }}
                  >
                    {value ?? '—'}
                  </Typography>
                </Stack>
              ),
            };
          };
          return {
            id: row.username,
            username: row.username,
            current: rowMatchesUsername(row, currentUsername),
            identity: <MobileLeaderboardUser rank={row.rowIndex} username={row.username} />,
            main: entry(primary),
            details: metrics.filter((metric) => metric !== primary).map(entry),
          };
        })}
        rowCount={stableRowCount}
        loading={loading}
        paginationModel={paginationModel}
        onPaginationModelChange={onPaginationModelChange}
        routePagination
        sortModel={sortModel}
        onSortModelChange={onSortModelChange}
        sortOptions={metrics}
        emptyTitle={t('common.dataGrid.noRows.contestsRating')}
      />
    );
  }

  return (
    <DataGrid
      className="kep-data-grid-section"
      autoHeight
      slots={{ pagination: RouteDataGridListPagination }}
      disableRowSelectionOnClick
      loading={loading}
      rows={rows}
      columns={columns}
      localeText={{ noRowsLabel: t('common.dataGrid.noRows.contestsRating') }}
      getRowId={(row) => row.username}
      getRowClassName={({ row }) =>
        rowMatchesUsername(row, currentUsername) ? 'MuiDataGrid-row--currentUser' : ''
      }
      rowCount={stableRowCount}
      paginationMode="server"
      sortingMode="server"
      paginationModel={paginationModel}
      onPaginationModelChange={onPaginationModelChange}
      sortModel={sortModel}
      onSortModelChange={onSortModelChange}
      pageSizeOptions={[10, 20, 50]}
      disableColumnFilter
      disableColumnMenu
      disableColumnSelector
      getRowHeight={() => 76}
      sx={{
        border: 'none',
        '& .MuiDataGrid-columnHeaders': { backgroundColor: 'background.default' },
        '& .MuiDataGrid-columnHeaderTitle': { fontWeight: 700 },
        '& .MuiDataGrid-cell': { py: 2 },
        '& .MuiDataGrid-row:hover': { backgroundColor: 'action.hover' },
      }}
    />
  );
};

export default ContestsRatingPageTable;
