import { useTranslation } from 'react-i18next';
import { Avatar, Stack, Typography } from '@mui/material';
import { DataGrid, type GridColDef, type GridPaginationModel } from '@mui/x-data-grid';
import { useBreakpoints } from 'app/providers/BreakpointsProvider';
import type { ProjectsRating } from 'modules/projects/domain/entities/projects-rating.types';
import MobileLeaderboardUser from 'modules/users/ui/shared/components/MobileLeaderboardUser';
import UserPopover from 'modules/users/ui/shared/components/UserPopover';
import { RouteDataGridListPagination } from 'shared/components/pagination/DataGridListPagination';
import LeaderboardRank, {
  leaderboardRankColumnWidth,
} from 'shared/components/rating/LeaderboardRank';
import MobileLeaderboardList from 'shared/components/rating/MobileLeaderboardList';
import useStableGridRowCount from 'shared/hooks/useStableGridRowCount';
import { createNumberFormatter } from 'shared/lib/numberFormat';

interface Props {
  rows: ProjectsRating[];
  total: number;
  loading: boolean;
  currentUsername?: string;
  paginationModel: GridPaginationModel;
  onPaginationModelChange: (model: GridPaginationModel) => void;
}

const ProjectsRatingTable = ({ rows, total, loading, currentUsername, ...pagination }: Props) => {
  const { t } = useTranslation();
  const { down } = useBreakpoints();
  const compact = down(1040);
  const formatter = createNumberFormatter({ maximumFractionDigits: 0 });
  const rowCount = useStableGridRowCount(total, loading);
  if (compact) {
    const points = (value: number) => (
      <Typography variant="metric" sx={{ fontSize: 21 }}>
        {formatter.format(value)}
      </Typography>
    );
    return (
      <MobileLeaderboardList
        rows={rows.map((row) => ({
          id: row.username,
          username: row.username,
          current: row.username === currentUsername,
          identity: (
            <MobileLeaderboardUser
              rank={row.rank}
              username={row.username}
              avatar={row.avatar}
              fullName={[row.firstName, row.lastName].filter(Boolean).join(' ')}
            />
          ),
          main: {
            label: t('projects.rating.points'),
            value: (
              <Typography variant="metric" color="primary.main" sx={{ fontSize: 22 }}>
                {formatter.format(row.rating)}
              </Typography>
            ),
          },
          details: [
            { label: t('projects.rating.completed'), value: points(row.completedProjects) },
            { label: t('projects.rating.passedTasks'), value: points(row.passedTasks) },
          ],
        }))}
        rowCount={rowCount}
        loading={loading}
        {...pagination}
        routePagination
        emptyTitle={t('projects.rating.emptyTitle')}
      />
    );
  }

  const columns: GridColDef<ProjectsRating>[] = [
    {
      field: 'rank',
      headerName: t('projects.rating.place'),
      width: leaderboardRankColumnWidth,
      align: 'right',
      headerAlign: 'right',
      renderCell: ({ row }) => <LeaderboardRank rank={row.rank} />,
    },
    {
      field: 'username',
      headerName: t('projects.user'),
      flex: 1.4,
      minWidth: 240,
      renderCell: ({ row }) => (
        <UserPopover
          username={row.username}
          avatar={row.avatar}
          fullName={[row.firstName, row.lastName].filter(Boolean).join(' ')}
          sx={{ minWidth: 0, maxWidth: '100%' }}
        >
          <Stack direction="row" spacing={1.25} alignItems="center" sx={{ minWidth: 0 }}>
            <Avatar
              src={row.avatar}
              alt=""
              sx={{ width: 32, height: 32, display: { xs: 'none', sm: 'flex' } }}
            />
            <Stack sx={{ minWidth: 0 }}>
              <Typography variant="subtitle2" fontWeight={600} noWrap>
                {row.username}
              </Typography>
              <Typography variant="caption" color="text.secondary" noWrap>
                {[row.firstName, row.lastName].filter(Boolean).join(' ')}
              </Typography>
            </Stack>
          </Stack>
        </UserPopover>
      ),
    },
    {
      field: 'rating',
      headerName: t('projects.rating.points'),
      width: 160,
      headerAlign: 'right',
      align: 'right',
      renderCell: ({ row }) => (
        <Typography variant="metric" color="primary.main" sx={{ fontSize: 26 }}>
          {formatter.format(row.rating)}
        </Typography>
      ),
    },
    {
      field: 'completedProjects',
      headerName: t('projects.rating.completed'),
      flex: 1,
      minWidth: 175,
      align: 'right',
      headerAlign: 'right',
      renderCell: ({ row }) => (
        <Typography variant="metric" sx={{ fontSize: 22 }}>
          {formatter.format(row.completedProjects)}
        </Typography>
      ),
    },
    {
      field: 'passedTasks',
      headerName: t('projects.rating.passedTasks'),
      flex: 1,
      minWidth: 165,
      align: 'right',
      headerAlign: 'right',
      renderCell: ({ row }) => (
        <Typography variant="metric" sx={{ fontSize: 22 }}>
          {formatter.format(row.passedTasks)}
        </Typography>
      ),
    },
  ];

  return (
    <DataGrid
      className="kep-data-grid-section"
      autoHeight
      rows={rows}
      columns={columns.map((column) => ({ ...column, sortable: false }))}
      getRowId={(row) => row.username}
      getRowClassName={({ row }) =>
        row.username === currentUsername ? 'MuiDataGrid-row--currentUser' : ''
      }
      loading={loading}
      rowCount={rowCount}
      paginationMode="server"
      {...pagination}
      pageSizeOptions={[10, 20, 50]}
      rowHeight={76}
      disableRowSelectionOnClick
      disableColumnFilter
      disableColumnMenu
      disableColumnSelector
      slots={{ pagination: RouteDataGridListPagination }}
      localeText={{ noRowsLabel: t('projects.rating.emptyTitle') }}
      sx={{ border: 0, '& .MuiDataGrid-cell': { display: 'flex', alignItems: 'center' } }}
    />
  );
};

export default ProjectsRatingTable;
