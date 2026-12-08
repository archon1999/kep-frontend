import { useTranslation } from 'react-i18next';
import { Avatar, Box, Chip, Stack, Typography } from '@mui/material';
import {
  DataGrid,
  GridColDef,
  GridPaginationModel,
  GridSortModel,
  GridValidRowModel,
} from '@mui/x-data-grid';
import { getRankColor } from 'app/theme/colors/medals';
import { UsersListItem } from 'modules/users/domain/entities/user.entity';
import UserPopover from 'modules/users/ui/shared/components/UserPopover';
import KepIcon from 'shared/components/base/KepIcon';
import CountryFlagIcon from 'shared/components/common/CountryFlagIcon';
import { getDataGridNoRowsOverlaySlotProps } from 'shared/components/common/DataGridNoRowsOverlay';
import KepcoinValue from 'shared/components/common/KepcoinValue';
import { RouteDataGridListPagination } from 'shared/components/pagination/DataGridListPagination';
import ChallengesRatingChip from 'shared/components/rating/ChallengesRatingChip';
import ContestsRatingChip from 'shared/components/rating/ContestsRatingChip';
import Streak from 'shared/components/rating/Streak';
import useStableGridRowCount from 'shared/hooks/useStableGridRowCount';
import { createNumberFormatter } from 'shared/lib/numberFormat';
import { rowMatchesUsername } from 'shared/lib/pinnedRows';

export interface UsersDataGridLabels {
  user: string;
  skills: string;
  activity: string;
  contests: string;
  challenges: string;
  solvedProblems: string;
  streak: string;
  kepcoin: string;
  lastSeen: string;
  emptyValue: string;
}

interface UsersDataGridProps {
  rows: UsersListItem[];
  rowCount: number;
  loading?: boolean;
  paginationModel: GridPaginationModel;
  onPaginationModelChange: (model: GridPaginationModel) => void;
  sortModel: GridSortModel;
  onSortModelChange: (model: GridSortModel) => void;
  columnLabels: UsersDataGridLabels;
  countryLabels?: Record<string, string>;
  isFiltered?: boolean;
  currentUsername?: string;
}

const UsersDataGrid = ({
  rows,
  rowCount,
  loading,
  paginationModel,
  onPaginationModelChange,
  sortModel,
  onSortModelChange,
  columnLabels,
  isFiltered,
  currentUsername,
}: UsersDataGridProps) => {
  const { t, i18n } = useTranslation();
  const solvedNumber = createNumberFormatter({ maximumFractionDigits: 0 }, i18n.language);
  const stableRowCount = useStableGridRowCount(rowCount, Boolean(loading));
  const columns: GridColDef<GridValidRowModel>[] = [
    {
      field: 'username',
      headerName: columnLabels.user,
      flex: 1.4,
      minWidth: 220,
      sortable: true,
      renderHeader: (params) => (
        <Box sx={{ ml: 2, display: 'flex', fontWeight: 500, alignItems: 'center' }}>
          {params.colDef.headerName}
        </Box>
      ),
      renderCell: ({ row }) => {
        const user = row as UsersListItem;
        const name = [user.firstName, user.lastName].filter(Boolean).join(' ');
        const countryCode = user.country?.toUpperCase();

        return (
          <Stack direction="row" spacing={2} alignItems="center" sx={{ minWidth: 0 }}>
            {user.rowIndex !== undefined && (
              <Typography
                color={getRankColor(user.rowIndex)}
                fontWeight={800}
                sx={{
                  minWidth: 34,
                  flexShrink: 0,
                  fontSize: 18,
                  textAlign: 'right',
                  overflow: 'visible',
                  textOverflow: 'clip',
                }}
              >
                {user.rowIndex}.
              </Typography>
            )}
            <Avatar src={user.avatar} alt={user.username} sx={{ width: 42, height: 42 }} />
            <Stack direction="column" spacing={0.25} minWidth={0}>
              <UserPopover
                username={user.username}
                countryCode={countryCode}
                fullName={name}
                avatar={user.avatar}
                streak={user.streak}
              >
                <Stack direction="row" spacing={1} alignItems="center" minWidth={0}>
                  <Typography color="primary" fontWeight={600} variant="subtitle2" noWrap>
                    {user.username}
                  </Typography>
                  {countryCode && (
                    <Stack direction="row" spacing={0.5} alignItems="center" minWidth={0}>
                      <CountryFlagIcon code={countryCode} size={16} />
                    </Stack>
                  )}
                </Stack>
              </UserPopover>
              {name && (
                <Typography variant="body2" color="text.secondary" noWrap>
                  {name}
                </Typography>
              )}
            </Stack>
          </Stack>
        );
      },
    },
    {
      field: 'skillsRating',
      headerName: columnLabels.skills,
      flex: 0.5,
      minWidth: 80,
      sortable: true,
      renderCell: ({ row }) => {
        const user = row as UsersListItem;

        return (
          <Chip
            size="small"
            label={user.skillsRating?.value ?? columnLabels.emptyValue}
            variant="soft"
            color="primary"
          />
        );
      },
    },
    {
      field: 'activityRating',
      headerName: columnLabels.activity,
      flex: 0.5,
      minWidth: 80,
      sortable: true,
      renderCell: ({ row }) => {
        const user = row as UsersListItem;

        return (
          <Chip
            size="small"
            label={user.activityRating?.value ?? columnLabels.emptyValue}
            variant="soft"
            color="info"
          />
        );
      },
    },
    {
      field: 'contestsRating',
      headerName: columnLabels.contests,
      minWidth: 120,
      flex: 0.5,
      sortable: true,
      renderCell: ({ row }) => {
        const user = row as UsersListItem;

        return (
          <Stack direction="row" alignItems="center" spacing={1} width="100%">
            <ContestsRatingChip title={user.contestsRating?.title} imgSize={28} />
            <Typography variant="body2" fontWeight={600} noWrap>
              {user.contestsRating?.value ?? columnLabels.emptyValue}
            </Typography>
          </Stack>
        );
      },
    },
    {
      field: 'challengesRating',
      headerName: columnLabels.challenges,
      minWidth: 130,
      sortable: true,
      renderCell: ({ row }) => {
        const user = row as UsersListItem;

        return (
          <Stack direction="row" spacing={1} alignItems="center" width="100%">
            <ChallengesRatingChip title={user.challengesRating?.title} />
            <Typography variant="body2" fontWeight={600} noWrap>
              {user.challengesRating?.value ?? columnLabels.emptyValue}
            </Typography>
          </Stack>
        );
      },
    },
    {
      field: 'solvedProblems',
      headerName: columnLabels.solvedProblems,
      description: t('users.profile.ratings.solved'),
      type: 'number',
      align: 'center',
      headerAlign: 'center',
      minWidth: 112,
      sortable: true,
      renderCell: ({ row }) => {
        const count = (row as UsersListItem).solvedProblems;
        if (count == null) {
          return (
            <Typography variant="body2" color="text.secondary">
              {columnLabels.emptyValue}
            </Typography>
          );
        }

        return (
          <Stack direction="row" alignItems="center" spacing={0.75} color="primary.main">
            <KepIcon name="solved" width={16} height={16} aria-hidden />
            <Typography variant="metric" fontSize={18} noWrap>
              {solvedNumber.format(count)}
            </Typography>
          </Stack>
        );
      },
    },
    {
      field: 'streak',
      headerName: columnLabels.streak,
      minWidth: 110,
      sortable: true,
      renderCell: ({ row }) => {
        const user = row as UsersListItem;

        return (
          <Stack spacing={0.5} alignItems="flex-start">
            <Streak
              streak={user.streak}
              maxStreak={user.maxStreak}
              fallback={columnLabels.emptyValue}
            />
            <Streak
              streak={user.maxStreak}
              fallback={columnLabels.emptyValue}
              iconAlt={t('users.columns.maxStreak')}
              color="text.secondary"
              fontWeight={600}
            />
          </Stack>
        );
      },
    },
    {
      field: 'kepcoin',
      headerName: columnLabels.kepcoin,
      minWidth: 108,
      sortable: true,
      renderCell: ({ row }) => {
        const user = row as UsersListItem;

        return (
          <KepcoinValue value={user.kepcoin ?? 0} iconSize={20} width="100%" fontWeight={600} />
        );
      },
    },
    {
      field: 'lastSeen',
      headerName: columnLabels.lastSeen,
      minWidth: 132,
      sortable: true,
      renderCell: ({ row }) => {
        const user = row as UsersListItem;
        return <Chip color="neutral" label={user.lastSeen} sx={{ maxWidth: 1 }} />;
      },
    },
  ];

  return (
    <DataGrid
      className="kep-data-grid-section"
      autoHeight
      sortingOrder={['desc', 'asc', null]}
      rowHeight={72}
      rows={rows}
      rowCount={stableRowCount}
      loading={loading}
      paginationModel={paginationModel}
      onPaginationModelChange={onPaginationModelChange}
      pageSizeOptions={[10, 20, 50]}
      paginationMode="server"
      slots={{ pagination: RouteDataGridListPagination }}
      sortModel={sortModel}
      onSortModelChange={onSortModelChange}
      sortingMode="server"
      columns={columns}
      localeText={{ noRowsLabel: t('common.dataGrid.noRows.users') }}
      slotProps={getDataGridNoRowsOverlaySlotProps({ filtered: isFiltered })}
      disableRowSelectionOnClick
      getRowId={(row) => (row as UsersListItem).id ?? (row as UsersListItem).username}
      getRowClassName={({ row }) =>
        rowMatchesUsername(row, currentUsername) ? 'MuiDataGrid-row--currentUser' : ''
      }
      sx={{
        mb: 2,
      }}
    />
  );
};

export default UsersDataGrid;
