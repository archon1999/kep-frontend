import { type ReactNode, useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, IconButton, MenuItem, Skeleton, Stack, TextField, Typography } from '@mui/material';
import type { GridPaginationModel, GridSortModel } from '@mui/x-data-grid';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import {
  ListFeedback,
  ListPagination,
  RouteListPagination,
} from 'shared/components/sections/common/FramedListPage';

interface LeaderboardEntry {
  label: string;
  value: ReactNode;
}

interface MobileLeaderboardRow {
  id: string | number;
  username: string;
  identity: ReactNode;
  main: LeaderboardEntry;
  details: LeaderboardEntry[];
  current?: boolean;
}

interface MobileLeaderboardListProps {
  rows: MobileLeaderboardRow[];
  rowCount: number;
  loading?: boolean;
  paginationModel: GridPaginationModel;
  onPaginationModelChange: (model: GridPaginationModel) => void;
  sortOptions?: { field: string; label: string }[];
  sortModel?: GridSortModel;
  onSortModelChange?: (model: GridSortModel) => void;
  emptyTitle: string;
  isFiltered?: boolean;
  routePagination?: boolean;
  allowDefaultOrder?: boolean;
}

const MobileLeaderboardItem = ({ row }: { row: MobileLeaderboardRow }) => {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const detailsId = useId();

  return (
    <Box
      component="li"
      sx={(theme) => ({
        borderBottom: 1,
        borderColor: 'divider',
        bgcolor: row.current ? theme.vars.palette.primary.lighter : undefined,
      })}
    >
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) auto auto',
          alignItems: 'center',
          columnGap: 0.75,
          pl: 'var(--kep-content-inset)',
          pr: { xs: 0.75, sm: 1.5 },
          py: 1.25,
          minHeight: 70,
        }}
      >
        <Box sx={{ minWidth: 0 }}>{row.identity}</Box>
        <Stack alignItems="flex-end" spacing={0.25} sx={{ maxWidth: 'min(35vw, 160px)' }}>
          <Typography
            variant="caption"
            color="text.secondary"
            textAlign="right"
            lineHeight={1.25}
            sx={{ overflowWrap: 'anywhere' }}
          >
            {row.main.label}
          </Typography>
          {row.main.value}
        </Stack>
        <IconButton
          size="small"
          aria-label={t('common.leaderboard.detailsFor', { username: row.username })}
          aria-expanded={expanded}
          aria-controls={detailsId}
          onClick={() => setExpanded((value) => !value)}
          sx={{ width: 40, height: 40, color: 'text.secondary' }}
        >
          <IconifyIcon
            icon="material-symbols:keyboard-arrow-down-rounded"
            fontSize={24}
            aria-hidden
            sx={{ transform: expanded ? 'rotate(180deg)' : undefined }}
          />
        </IconButton>
      </Box>
      <Box id={detailsId} hidden={!expanded}>
        {expanded && (
          <Box
            component="dl"
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs:
                  row.details.length === 3
                    ? 'repeat(3, minmax(0, 1fr))'
                    : 'repeat(2, minmax(0, 1fr))',
                sm:
                  row.details.length === 2
                    ? 'repeat(2, minmax(0, 1fr))'
                    : 'repeat(3, minmax(0, 1fr))',
              },
              gap: 1.5,
              m: 0,
              py: 1.5,
              px: 'var(--kep-content-inset)',
              borderTop: 1,
              borderColor: 'divider',
            }}
          >
            {row.details.map(({ label, value }) => (
              <Box key={label} sx={{ minWidth: 0 }}>
                <Typography
                  component="dt"
                  variant="caption"
                  color="text.secondary"
                  sx={{ overflowWrap: 'anywhere' }}
                >
                  {label}
                </Typography>
                <Box component="dd" sx={{ m: 0, mt: 0.25, minHeight: 22 }}>
                  {value}
                </Box>
              </Box>
            ))}
          </Box>
        )}
      </Box>
    </Box>
  );
};

const MobileLeaderboardList = ({
  rows,
  rowCount,
  loading,
  paginationModel,
  onPaginationModelChange,
  sortOptions = [],
  sortModel = [],
  onSortModelChange,
  emptyTitle,
  isFiltered,
  routePagination,
  allowDefaultOrder,
}: MobileLeaderboardListProps) => {
  const { t } = useTranslation();
  const sort = sortModel[0];
  const field = sortOptions.find((option) => option.field === sort?.field)?.field;
  const nextDirection = sort?.sort === 'desc' ? 'asc' : 'desc';
  const Pagination = routePagination ? RouteListPagination : ListPagination;

  return (
    <Box data-list-start sx={{ minWidth: 0 }} aria-busy={loading || undefined}>
      {sortOptions.length > 0 && onSortModelChange && (
        <Stack
          direction="row"
          alignItems="center"
          gap={1}
          sx={{ px: 'var(--kep-content-inset)', py: 1.5, borderBottom: 1, borderColor: 'divider' }}
        >
          <TextField
            select
            size="small"
            label={t('common.leaderboard.sortBy')}
            value={field ?? (allowDefaultOrder ? 'default' : (sortOptions[0]?.field ?? ''))}
            onChange={(event) => {
              const selected = event.target.value;
              onSortModelChange(selected === 'default' ? [] : [{ field: selected, sort: 'desc' }]);
            }}
            sx={{ flex: 1, minWidth: 0, maxWidth: { sm: 280 } }}
          >
            {allowDefaultOrder && (
              <MenuItem value="default">{t('common.leaderboard.defaultOrder')}</MenuItem>
            )}
            {sortOptions.map((option) => (
              <MenuItem key={option.field} value={option.field}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
          <IconButton
            disabled={!field}
            aria-label={t(
              nextDirection === 'asc'
                ? 'common.leaderboard.ascending'
                : 'common.leaderboard.descending',
            )}
            onClick={() => field && onSortModelChange([{ field, sort: nextDirection }])}
            sx={{ width: 40, height: 40, flexShrink: 0 }}
          >
            <IconifyIcon
              icon={sort?.sort === 'asc' ? 'mdi:sort-ascending' : 'mdi:sort-descending'}
              sx={{ fontSize: 21 }}
              aria-hidden
            />
          </IconButton>
        </Stack>
      )}

      {rows.length > 0 ? (
        <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
          {rows.map((row) => (
            <MobileLeaderboardItem key={row.id} row={row} />
          ))}
        </Box>
      ) : (
        <ListFeedback
          loading={Boolean(loading)}
          empty
          emptyTitle={emptyTitle}
          emptyMessage={t(
            isFiltered
              ? 'common.dataGrid.emptyState.filteredDescription'
              : 'common.dataGrid.emptyState.description',
          )}
          errorMessage={t('common.loadFailed')}
          kind={isFiltered ? 'search' : 'empty'}
          loadingContent={
            <Stack gap={1} sx={{ px: 'var(--kep-content-inset)', py: 2 }}>
              <Skeleton variant="rounded" height={60} />
              <Skeleton variant="rounded" height={60} />
              <Skeleton variant="rounded" height={60} />
            </Stack>
          }
        />
      )}
      <Pagination
        page={paginationModel.page + 1}
        count={Math.max(1, Math.ceil(rowCount / paginationModel.pageSize))}
        disabled={loading}
        onChange={(page) => onPaginationModelChange({ ...paginationModel, page: page - 1 })}
      />
    </Box>
  );
};

export default MobileLeaderboardList;
