import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Stack, Typography, useMediaQuery, useTheme } from '@mui/material';
import {
  DataGrid,
  GridColDef,
  GridPaginationModel,
  GridRenderCellParams,
  GridSortModel,
} from '@mui/x-data-grid';
import { difficultyColorByKey, difficultyOptions } from 'modules/problems/config/difficulty';
import { ProblemsRatingRow } from 'modules/problems/domain/entities/problem.entity';
import UserPopover from 'modules/users/ui/shared/components/UserPopover.tsx';
import { RouteDataGridListPagination } from 'shared/components/pagination/DataGridListPagination';
import ContestsRatingChip from 'shared/components/rating/ContestsRatingChip';
import LeaderboardRank, {
  leaderboardRankColumnWidth,
} from 'shared/components/rating/LeaderboardRank';
import MobileLeaderboardList from 'shared/components/rating/MobileLeaderboardList';
import useStableGridRowCount from 'shared/hooks/useStableGridRowCount';
import { createNumberFormatter } from 'shared/lib/numberFormat';
import { rowMatchesUsername } from 'shared/lib/pinnedRows';

export type ProblemsRatingDataGridLabels = {
  rank: string;
  user: string;
  rating: string;
  solved: string;
  difficulties: Record<(typeof difficultyOptions)[number]['key'], string>;
  emptyValue: string;
};

interface ProblemsRatingDataGridProps {
  rows: ProblemsRatingRow[];
  rowCount: number;
  loading?: boolean;
  paginationModel: GridPaginationModel;
  onPaginationModelChange: (model: GridPaginationModel) => void;
  sortModel: GridSortModel;
  onSortModelChange: (model: GridSortModel) => void;
  labels: ProblemsRatingDataGridLabels;
  currentUsername?: string;
}

type RatingMetricColumn = GridColDef<ProblemsRatingRow> & {
  headerName: string;
  renderValue: (row: ProblemsRatingRow) => ReactNode;
};

const alignedMetric = { headerAlign: 'right', align: 'right', sortable: true } as const;

const ProblemsRatingDataGrid = ({
  rows,
  rowCount,
  loading,
  paginationModel,
  onPaginationModelChange,
  sortModel,
  onSortModelChange,
  labels,
  currentUsername,
}: ProblemsRatingDataGridProps) => {
  const theme = useTheme();
  const { t, i18n } = useTranslation();
  const compact = useMediaQuery(theme.breakpoints.down('md'));
  const stableRowCount = useStableGridRowCount(rowCount, Boolean(loading));
  const scoreFormatter = createNumberFormatter({ maximumFractionDigits: 20 }, i18n.language);

  const renderUser = (row: ProblemsRatingRow) => (
    <UserPopover username={row.user.username}>
      <Stack direction="row" spacing={compact ? 0.5 : 1} alignItems="center" minWidth={0}>
        <ContestsRatingChip title={row.user.ratingTitle} imgSize={compact ? 20 : undefined} />
        <Typography
          fontWeight={500}
          noWrap={!compact}
          sx={compact ? { fontSize: 13, overflowWrap: 'anywhere' } : undefined}
        >
          {row.user.username}
        </Typography>
      </Stack>
    </UserPopover>
  );

  const renderTotal = (value: number | undefined, color: string) => (
    <Typography
      variant="body2"
      fontWeight={700}
      color={color}
      sx={{ textAlign: compact ? 'inherit' : 'right', width: '100%' }}
    >
      {value == null ? labels.emptyValue : compact ? scoreFormatter.format(value) : value}
    </Typography>
  );

  const ratingColumn: RatingMetricColumn = {
    ...alignedMetric,
    field: 'rating',
    headerName: labels.rating,
    minWidth: 140,
    flex: 0.5,
    renderValue: (row) => renderTotal(row.rating, 'secondary.main'),
  };

  const metricColumns: RatingMetricColumn[] = [
    ...difficultyOptions.map<RatingMetricColumn>(({ key }) => ({
      ...alignedMetric,
      field: key,
      headerName: labels.difficulties[key],
      renderValue: (row) => (
        <Typography
          variant="body2"
          fontWeight={400}
          color={theme.palette[difficultyColorByKey[key]]?.main ?? theme.palette.primary.main}
        >
          {row[key] ?? labels.emptyValue}
        </Typography>
      ),
    })),
    {
      ...alignedMetric,
      field: 'solved',
      headerName: labels.solved,
      minWidth: 130,
      flex: 0.5,
      renderValue: (row) => renderTotal(row.solved, 'success.main'),
    },
    ratingColumn,
  ];

  if (compact) {
    const primary =
      metricColumns.find(({ field }) => field === sortModel[0]?.field) ?? ratingColumn;
    return (
      <MobileLeaderboardList
        rows={rows.map((row) => ({
          id: row.user.username,
          username: row.user.username,
          identity: (
            <Stack direction="row" alignItems="center" spacing={0.75} minWidth={0}>
              <LeaderboardRank rank={row.rowIndex} />
              {renderUser(row)}
            </Stack>
          ),
          main: { label: primary.headerName, value: primary.renderValue(row) },
          details: metricColumns
            .filter(({ field }) => field !== primary.field)
            .map(({ headerName, renderValue }) => ({ label: headerName, value: renderValue(row) })),
          current: rowMatchesUsername(row, currentUsername),
        }))}
        rowCount={stableRowCount}
        loading={loading}
        routePagination
        paginationModel={paginationModel}
        onPaginationModelChange={onPaginationModelChange}
        sortOptions={metricColumns.map(({ field, headerName }) => ({ field, label: headerName }))}
        sortModel={sortModel}
        onSortModelChange={onSortModelChange}
        emptyTitle={t('common.dataGrid.noRows.problemsRating')}
      />
    );
  }

  const columns: GridColDef<ProblemsRatingRow>[] = [
    {
      field: 'rowIndex',
      headerName: labels.rank,
      width: leaderboardRankColumnWidth,
      align: 'right',
      headerAlign: 'right',
      sortable: false,
      renderCell: ({ row }) => <LeaderboardRank rank={row.rowIndex} />,
    },
    {
      field: 'user',
      headerName: labels.user,
      flex: 1.4,
      minWidth: 160,
      sortable: false,
      renderHeader: (params) => (
        <Stack direction="row" alignItems="center" spacing={1} sx={{ pl: 1 }}>
          <Typography variant="subtitle2" fontWeight={700} color="text.primary">
            {params.colDef.headerName}
          </Typography>
        </Stack>
      ),
      renderCell: ({ row }) => renderUser(row),
    },
    ...metricColumns.map(({ renderValue, ...column }) => ({
      ...column,
      renderCell: ({ row }: GridRenderCellParams<ProblemsRatingRow>) => renderValue(row),
    })),
  ];

  return (
    <DataGrid
      className="kep-data-grid-section"
      autoHeight
      slots={{ pagination: RouteDataGridListPagination }}
      rowHeight={76}
      rows={rows}
      sortingOrder={['desc', 'asc', null]}
      rowCount={stableRowCount}
      loading={loading}
      paginationModel={paginationModel}
      onPaginationModelChange={onPaginationModelChange}
      pageSizeOptions={[10, 20, 50]}
      paginationMode="server"
      sortModel={sortModel}
      onSortModelChange={onSortModelChange}
      sortingMode="server"
      columns={columns}
      localeText={{ noRowsLabel: t('common.dataGrid.noRows.problemsRating') }}
      disableRowSelectionOnClick
      getRowId={(row) => `${row.user.username}-${row.rowIndex}`}
      getRowClassName={({ row }) =>
        rowMatchesUsername(row, currentUsername) ? 'MuiDataGrid-row--currentUser' : ''
      }
      disableColumnMenu
      sx={{
        '& .MuiDataGrid-columnHeaderTitle': {
          fontWeight: 700,
        },
        '& .MuiDataGrid-cell': {
          outline: 'none',
        },
        '& .MuiDataGrid-columnHeader, & .MuiDataGrid-cell': {
          py: 1,
        },
      }}
    />
  );
};

export default ProblemsRatingDataGrid;
