import { useTranslation } from 'react-i18next';
import { Avatar, Stack, Typography } from '@mui/material';
import {
  DataGrid,
  GridColDef,
  GridPaginationModel,
  GridSortModel,
  GridValidRowModel,
} from '@mui/x-data-grid';
import { useBreakpoints } from 'app/providers/BreakpointsProvider';
import ChallengeRecord from 'modules/challenges/ui/shared/components/ChallengeRecord';
import MobileLeaderboardUser from 'modules/users/ui/shared/components/MobileLeaderboardUser';
import UserPopover from 'modules/users/ui/shared/components/UserPopover.tsx';
import { RouteDataGridListPagination } from 'shared/components/pagination/DataGridListPagination';
import ChallengesRatingChip from 'shared/components/rating/ChallengesRatingChip.tsx';
import LeaderboardRank, {
  leaderboardRankColumnWidth,
} from 'shared/components/rating/LeaderboardRank';
import MobileLeaderboardList from 'shared/components/rating/MobileLeaderboardList';
import useStableGridRowCount from 'shared/hooks/useStableGridRowCount';
import { rowMatchesUsername } from 'shared/lib/pinnedRows';

export type ChallengesRatingPageRow = GridValidRowModel & {
  username: string;
  avatar?: string;
  rowIndex: number;
  rating: number;
  rankTitle?: string;
  wins?: number;
  draws?: number;
  losses?: number;
  record?: string;
  all?: number;
};

type ChallengesRatingPageTableProps = {
  rows: ChallengesRatingPageRow[];
  rowCount: number;
  paginationModel: GridPaginationModel;
  sortModel: GridSortModel;
  loading: boolean;
  onPaginationModelChange: (model: GridPaginationModel) => void;
  onSortModelChange: (model: GridSortModel) => void;
  currentUsername?: string;
};

const ChallengesRatingPageTable = ({
  rows,
  rowCount,
  paginationModel,
  sortModel,
  loading,
  onPaginationModelChange,
  onSortModelChange,
  currentUsername,
}: ChallengesRatingPageTableProps) => {
  const { t, i18n } = useTranslation();
  const { down } = useBreakpoints();
  const compact = down('md');
  const stableRowCount = useStableGridRowCount(rowCount, loading);

  const rating = (value: number) => (
    <Typography variant="metric" color="primary.main" sx={{ fontSize: 21 }}>
      {Number(value ?? 0).toLocaleString(i18n.language, { maximumFractionDigits: 1 })}
    </Typography>
  );

  if (compact) {
    const label = t('challenges.table.rating');
    return (
      <MobileLeaderboardList
        rows={rows.map((row) => ({
          id: row.username,
          username: row.username,
          current: rowMatchesUsername(row, currentUsername),
          identity: (
            <MobileLeaderboardUser
              rank={row.rowIndex}
              username={row.username}
              avatar={row.avatar}
              subtitle={<ChallengesRatingChip title={row.rankTitle} />}
            />
          ),
          main: { label, value: rating(row.rating) },
          details: [
            {
              label: t('challenges.statisticsPage.results.win'),
              value: (
                <Typography variant="metric" color="success.main">
                  {row.wins ?? 0}
                </Typography>
              ),
            },
            {
              label: t('challenges.statisticsPage.results.draw'),
              value: (
                <Typography variant="metric" color="text.secondary">
                  {row.draws ?? 0}
                </Typography>
              ),
            },
            {
              label: t('challenges.statisticsPage.results.loss'),
              value: (
                <Typography variant="metric" color="error.main">
                  {row.losses ?? 0}
                </Typography>
              ),
            },
          ],
        }))}
        rowCount={stableRowCount}
        loading={loading}
        paginationModel={paginationModel}
        onPaginationModelChange={onPaginationModelChange}
        routePagination
        sortModel={sortModel}
        onSortModelChange={onSortModelChange}
        sortOptions={[
          { field: 'rating', label },
          { field: 'username', label: t('challenges.table.username') },
        ]}
        emptyTitle={t('common.dataGrid.noRows.challengesRating')}
      />
    );
  }

  const columns: GridColDef<ChallengesRatingPageRow>[] = [
    {
      field: 'rowIndex',
      headerName: t('challenges.table.place'),
      width: leaderboardRankColumnWidth,
      headerAlign: 'right',
      align: 'right',
      sortable: false,
      renderCell: ({ row }) => <LeaderboardRank rank={row.rowIndex} />,
    },
    {
      field: 'username',
      headerName: t('challenges.table.username'),
      flex: 1.4,
      minWidth: 210,
      sortable: true,
      renderCell: ({ row }) => (
        <UserPopover username={row.username} avatar={row.avatar}>
          <Stack direction="row" spacing={1.25} alignItems="center" sx={{ minWidth: 0 }}>
            <Avatar
              src={row.avatar}
              alt=""
              sx={{ width: 32, height: 32, display: { xs: 'none', sm: 'flex' } }}
            />
            <Typography variant="subtitle2" fontWeight={600} color="text.primary" noWrap>
              {row.username}
            </Typography>
          </Stack>
        </UserPopover>
      ),
    },
    {
      field: 'rankTitle',
      headerName: t('challenges.table.rank'),
      flex: 0.8,
      minWidth: 120,
      sortable: false,
      renderCell: ({ value }) => <ChallengesRatingChip title={value as string} size="small" />,
    },
    {
      field: 'rating',
      headerName: t('challenges.table.rating'),
      flex: 0.6,
      minWidth: 90,
      sortable: true,
      renderCell: ({ row }) => rating(row.rating),
    },
    {
      field: 'record',
      headerName: t('challenges.table.record'),
      flex: 1.1,
      minWidth: 180,
      sortable: false,
      renderCell: ({ row }) => (
        <ChallengeRecord wins={row.wins} draws={row.draws} losses={row.losses} compact />
      ),
    },
  ];

  return (
    <DataGrid
      className="kep-data-grid-section"
      autoHeight
      slots={{ pagination: RouteDataGridListPagination }}
      rowHeight={76}
      disableRowSelectionOnClick
      columns={columns}
      rows={rows}
      getRowClassName={({ row }) =>
        rowMatchesUsername(row, currentUsername) ? 'MuiDataGrid-row--currentUser' : ''
      }
      localeText={{ noRowsLabel: t('common.dataGrid.noRows.challengesRating') }}
      rowCount={stableRowCount}
      paginationMode="server"
      sortingMode="server"
      paginationModel={paginationModel}
      onPaginationModelChange={onPaginationModelChange}
      sortModel={sortModel}
      onSortModelChange={onSortModelChange}
      loading={loading}
      pageSizeOptions={[10, 20, 50]}
      disableColumnFilter
      disableColumnSelector
      disableColumnMenu
    />
  );
};

export default ChallengesRatingPageTable;
