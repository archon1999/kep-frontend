import { type ReactNode, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Avatar, Chip, Stack, Tooltip, Typography, useMediaQuery, useTheme } from '@mui/material';
import {
  DataGrid,
  GridColDef,
  GridPaginationModel,
  GridRenderCellParams,
  GridSortModel,
} from '@mui/x-data-grid';
import { UsersListItem } from 'modules/users/domain/entities/user.entity';
import { getUserPresence } from 'modules/users/domain/utils/userPresence';
import UserPopover from 'modules/users/ui/shared/components/UserPopover';
import KepIcon from 'shared/components/base/KepIcon';
import CountryFlagIcon from 'shared/components/common/CountryFlagIcon';
import { getDataGridNoRowsOverlaySlotProps } from 'shared/components/common/DataGridNoRowsOverlay';
import KepcoinValue from 'shared/components/common/KepcoinValue';
import { RouteDataGridListPagination } from 'shared/components/pagination/DataGridListPagination';
import ChallengesRatingChip from 'shared/components/rating/ChallengesRatingChip';
import ContestsRatingChip from 'shared/components/rating/ContestsRatingChip';
import LeaderboardRank from 'shared/components/rating/LeaderboardRank';
import MobileLeaderboardList from 'shared/components/rating/MobileLeaderboardList';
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
  mobilePrimaryField: string;
  countryLabels?: Record<string, string>;
  isFiltered?: boolean;
  currentUsername?: string;
}

type UsersMetricColumn = GridColDef<UsersListItem> & {
  headerName: string;
  renderValue: (user: UsersListItem, tabIndex?: number) => ReactNode;
};

const centeredColumn = { align: 'center', headerAlign: 'center' } as const;
const presenceTones = {
  online: 'success',
  recently: 'info',
  withinDay: 'yellow',
  withinMonth: 'warning',
  longAgo: 'error',
} as const;

const UsersDataGrid = ({
  rows,
  rowCount,
  loading,
  paginationModel,
  onPaginationModelChange,
  sortModel,
  onSortModelChange,
  columnLabels,
  mobilePrimaryField,
  isFiltered,
  currentUsername,
}: UsersDataGridProps) => {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const compact = useMediaQuery(theme.breakpoints.down('md'));
  const integer = createNumberFormatter({ maximumFractionDigits: 0 }, i18n.language);
  const stableRowCount = useStableGridRowCount(rowCount, Boolean(loading));
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(interval);
  }, []);

  const renderRating = (value?: number | string, color = 'text.primary') => (
    <Typography
      variant="metric"
      fontSize={18}
      color={value == null ? 'text.secondary' : color}
      noWrap
    >
      {value ?? columnLabels.emptyValue}
    </Typography>
  );

  const renderScaledRating = (value: number | string | undefined, icon: 'rating' | 'todo') => {
    const numericValue = Number(value);
    if (value == null || !Number.isFinite(numericValue)) return renderRating(value);

    const score = Math.min(100, Math.max(0, numericValue));
    return (
      <Stack
        direction="row"
        alignItems="center"
        spacing={0.75}
        sx={({ vars: { palette } }) => ({
          color:
            score <= 50
              ? `color-mix(in srgb, ${palette.text.primary} ${2 * score}%, ${palette.text.secondary})`
              : `color-mix(in srgb, ${palette.primary.main} ${2 * (score - 50)}%, ${palette.text.primary})`,
        })}
      >
        <KepIcon name={icon} width={16} height={16} aria-hidden />
        {renderRating(value, 'inherit')}
      </Stack>
    );
  };

  const renderUser = (user: UsersListItem) => {
    const name = [user.firstName, user.lastName].filter(Boolean).join(' ');
    const countryCode = user.country?.toUpperCase();

    return (
      <Stack
        direction="row"
        spacing={compact ? 0.5 : 1.5}
        alignItems="center"
        sx={{ minWidth: 0, ...(compact && { '& > .MuiTypography-metric': { minWidth: 0 } }) }}
      >
        {user.rowIndex !== undefined && <LeaderboardRank rank={user.rowIndex} />}
        <Avatar
          src={user.avatar}
          alt={user.username}
          sx={{
            width: compact ? 28 : 38,
            height: compact ? 28 : 38,
            flexShrink: 0,
            border: 1,
            borderColor: 'divider',
            color: 'primary.contrastText',
            fontSize: 14,
            fontWeight: 700,
            ...(compact && { '@media (max-width: 359px)': { display: 'none' } }),
          }}
        >
          {user.username.slice(0, 1).toUpperCase()}
        </Avatar>
        <Stack direction="column" spacing={0.25} minWidth={0}>
          <UserPopover
            username={user.username}
            countryCode={countryCode}
            fullName={name}
            avatar={user.avatar}
            streak={user.streak}
          >
            <Stack direction="row" spacing={compact ? 0.5 : 1} alignItems="center" minWidth={0}>
              <Typography
                color="primary"
                fontWeight={700}
                variant="subtitle2"
                noWrap={!compact}
                sx={compact ? { fontSize: 13, overflowWrap: 'anywhere' } : undefined}
              >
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
            <Typography variant="body2" color="text.secondary" lineHeight={1.3} noWrap>
              {name}
            </Typography>
          )}
        </Stack>
      </Stack>
    );
  };

  const userColumn: GridColDef<UsersListItem> = {
    field: 'username',
    headerName: columnLabels.user,
    flex: 1.4,
    minWidth: 220,
    sortable: true,
    renderHeader: (params) => (
      <Typography variant="label" sx={{ ml: 2 }}>
        {params.colDef.headerName}
      </Typography>
    ),
    renderCell: ({ row }) => renderUser(row),
  };

  const lastSeenColumn: UsersMetricColumn = {
    ...centeredColumn,
    field: 'lastSeen',
    headerName: columnLabels.lastSeen,
    minWidth: 152,
    sortable: true,
    renderValue: ({ lastSeen, lastSeenAt }, tabIndex) => {
      const presence = getUserPresence(lastSeenAt, now);
      const tone = presence ? presenceTones[presence] : undefined;
      const focusIndex = lastSeen ? tabIndex : undefined;

      return (
        <Tooltip title={lastSeen ?? ''} describeChild>
          {tone ? (
            <Chip
              component="span"
              variant="status"
              size="small"
              label={t(`users.presence.${presence}`)}
              tabIndex={focusIndex}
              sx={(theme) => ({
                '--kep-status-color':
                  tone === 'yellow' ? 'var(--kep-gold)' : theme.vars.palette[tone].dark,
                '& .MuiChip-label': { fontSize: theme.typography.caption.fontSize },
              })}
            />
          ) : (
            <Typography variant="body2" color="text.secondary" tabIndex={focusIndex}>
              {columnLabels.emptyValue}
            </Typography>
          )}
        </Tooltip>
      );
    },
  };

  const metricColumns: UsersMetricColumn[] = [
    {
      ...centeredColumn,
      field: 'skillsRating',
      headerName: columnLabels.skills,
      flex: 0.5,
      minWidth: 100,
      sortable: true,
      renderValue: (user) => renderScaledRating(user.skillsRating?.value, 'rating'),
    },
    {
      ...centeredColumn,
      field: 'activityRating',
      headerName: columnLabels.activity,
      flex: 0.5,
      minWidth: 100,
      sortable: true,
      renderValue: (user) => renderScaledRating(user.activityRating?.value, 'todo'),
    },
    {
      ...centeredColumn,
      field: 'contestsRating',
      headerName: columnLabels.contests,
      minWidth: 120,
      flex: 0.5,
      sortable: true,
      renderValue: (user) => {
        return (
          <Stack direction="row" alignItems="center" spacing={0.75}>
            <ContestsRatingChip title={user.contestsRating?.title} imgSize={26} />
            {renderRating(user.contestsRating?.value)}
          </Stack>
        );
      },
    },
    {
      ...centeredColumn,
      field: 'challengesRating',
      headerName: columnLabels.challenges,
      minWidth: 130,
      sortable: true,
      renderValue: (user) => {
        return (
          <Stack direction="row" alignItems="center" spacing={0.75}>
            <ChallengesRatingChip title={user.challengesRating?.title} />
            {renderRating(user.challengesRating?.value)}
          </Stack>
        );
      },
    },
    {
      ...centeredColumn,
      field: 'solvedProblems',
      headerName: columnLabels.solvedProblems,
      description: t('users.profile.ratings.solved'),
      type: 'number',
      minWidth: 112,
      sortable: true,
      renderValue: (user) => {
        const count = user.solvedProblems;
        if (count == null) {
          return (
            <Typography variant="body2" color="text.secondary">
              {columnLabels.emptyValue}
            </Typography>
          );
        }

        return (
          <Stack direction="row" alignItems="center" spacing={0.75} color="primary.main">
            <KepIcon name="problems" width={16} height={16} aria-hidden />
            <Typography variant="metric" fontSize={18} noWrap>
              {integer.format(count)}
            </Typography>
          </Stack>
        );
      },
    },
    {
      ...centeredColumn,
      field: 'streak',
      headerName: columnLabels.streak,
      minWidth: 110,
      sortable: true,
      renderValue: (user) => {
        return (
          <Stack spacing={0.5} alignItems="flex-start">
            <Streak
              streak={user.streak}
              maxStreak={user.maxStreak}
              fallback={columnLabels.emptyValue}
              iconSize={18}
              textVariant="metric"
              fontWeight={500}
              sx={{ '& .MuiTypography-metric': { fontSize: 18 } }}
            />
            <Streak
              streak={user.maxStreak}
              fallback={columnLabels.emptyValue}
              iconAlt={t('users.columns.maxStreak')}
              iconSize={18}
              textVariant="metric"
              color="text.secondary"
              fontWeight={500}
              sx={{ '& .MuiTypography-metric': { fontSize: 15 } }}
            />
          </Stack>
        );
      },
    },
    {
      ...centeredColumn,
      field: 'kepcoin',
      headerName: columnLabels.kepcoin,
      minWidth: 108,
      sortable: true,
      renderValue: (user) => {
        return (
          <KepcoinValue
            value={integer.format(user.kepcoin ?? 0)}
            iconSize={18}
            textVariant="metric"
            fontWeight={500}
            sx={{ '& .MuiTypography-metric': { fontSize: 18 } }}
          />
        );
      },
    },
    lastSeenColumn,
  ];

  if (compact) {
    const sortField = sortModel[0]?.field;
    const primaryColumn =
      metricColumns.find(({ field }) => field === (sortField || mobilePrimaryField)) ??
      metricColumns.find(({ field }) => field === mobilePrimaryField) ??
      lastSeenColumn;
    return (
      <MobileLeaderboardList
        rows={rows.map((user) => ({
          id: user.id ?? user.username,
          username: user.username,
          identity: renderUser(user),
          main: { label: primaryColumn.headerName, value: primaryColumn.renderValue(user, 0) },
          details: metricColumns
            .filter(({ field }) => field !== primaryColumn.field)
            .map(({ headerName, renderValue }) => ({
              label: headerName,
              value: renderValue(user, 0),
            })),
          current: rowMatchesUsername(user, currentUsername),
        }))}
        rowCount={stableRowCount}
        loading={loading}
        paginationModel={paginationModel}
        onPaginationModelChange={onPaginationModelChange}
        sortOptions={[
          { field: userColumn.field, label: columnLabels.user },
          ...metricColumns.map(({ field, headerName }) => ({ field, label: headerName })),
        ]}
        sortModel={sortModel}
        onSortModelChange={onSortModelChange}
        emptyTitle={t('common.dataGrid.noRows.users')}
        isFiltered={isFiltered}
        routePagination
        allowDefaultOrder
      />
    );
  }

  const columns: GridColDef<UsersListItem>[] = [
    userColumn,
    ...metricColumns.map(({ renderValue, ...column }) => ({
      ...column,
      renderCell: ({ row, tabIndex }: GridRenderCellParams<UsersListItem>) =>
        renderValue(row, tabIndex),
    })),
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
      getRowId={(row) => row.id ?? row.username}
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
