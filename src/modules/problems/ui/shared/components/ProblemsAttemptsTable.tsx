import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Button,
  Chip,
  IconButton,
  Paper,
  Skeleton,
  Stack,
  Tooltip,
  Typography,
  alpha,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { DataGrid, GridColDef, GridPaginationModel } from '@mui/x-data-grid';
import { useAuth } from 'app/providers/AuthProvider';
import { getResourceById, getResourceByParams, resources } from 'app/routes/resources';
import { rerunProblemAttempt } from 'modules/problems/application/mutations';
import { subscribeToAttemptUpdates } from 'modules/problems/application/queries';
import { reportAttemptVerdict } from 'modules/problems/application/recent-submissions';
import { AttemptListItem } from 'modules/problems/domain/entities/problem.entity';
import { canOpenAttemptProtocol } from 'modules/problems/domain/utils/attempt-protocol';
import UserPopover from 'modules/users/ui/shared/components/UserPopover.tsx';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import { getDataGridNoRowsOverlaySlotProps } from 'shared/components/common/DataGridNoRowsOverlay';
import EmptyState from 'shared/components/common/EmptyState';
import DataGridListPagination, {
  RouteDataGridListPagination,
} from 'shared/components/pagination/DataGridListPagination';
import AttemptLanguage from 'shared/components/problems/AttemptLanguage';
import AttemptVerdict from 'shared/components/problems/AttemptVerdict';
import { VerdictKey } from 'shared/components/problems/attemptVerdict.utils';
import {
  ListPagination,
  RouteListPagination,
} from 'shared/components/sections/common/FramedListPage';
import useStableGridRowCount from 'shared/hooks/useStableGridRowCount';
import { formatCalendarDateTime, formatDateTime as formatUserDateTime } from 'shared/lib/dateTime';
import { createNumberFormatter } from 'shared/lib/numberFormat';
import { wsService } from 'shared/services/websocket';
import AttemptDetailDialog from './AttemptDetailDialog.tsx';
import AttemptProtocolDialog from './AttemptProtocolDialog.tsx';

export interface AttemptRowsProps {
  metrics: typeof attemptMetrics;
  rows: AttemptListItem[];
  openDetail: (attempt: AttemptListItem) => void;
  renderVerdict: (attempt: AttemptListItem) => ReactNode;
  rerun?: (id: number) => void;
}

interface ProblemsAttemptsTableProps {
  renderRows?: (props: AttemptRowsProps) => ReactNode;
  attempts: AttemptListItem[];
  total: number;
  paginationModel: GridPaginationModel;
  onPaginationChange: (model: GridPaginationModel) => void;
  isLoading?: boolean;
  onRerun?: () => void;
  showProblemColumn?: boolean;
  showContestTimeSubmitted?: boolean;
  disableLockedAttemptDetails?: boolean;
  getProblemLink?: (attempt: AttemptListItem) => string;
  isFiltered?: boolean;
  mobileCards?: boolean;
  surface?: 'standalone' | 'section';
  paginationStyle?: 'table' | 'list';
  paginationPageKey?: string;
}

const getDefaultProblemLink = ({ contestId, contestProblemSymbol, problemId }: AttemptListItem) =>
  contestId && contestProblemSymbol
    ? getResourceByParams(resources.ContestProblem, { id: contestId, symbol: contestProblemSymbol })
    : getResourceById(resources.Problem, problemId);

function VerdictControl({
  attempt,
  onOpen,
  children,
}: {
  attempt: AttemptListItem;
  onOpen: (attempt: AttemptListItem) => void;
  children: ReactNode;
}) {
  const sx = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'flex-start',
    minWidth: 0,
    maxWidth: '100%',
    gap: 0.75,
    p: 0,
  };
  if (!canOpenAttemptProtocol(attempt)) {
    return (
      <Box component="span" sx={sx}>
        {children}
      </Box>
    );
  }
  return (
    <Button
      color="inherit"
      size="small"
      sx={{ ...sx, textTransform: 'none' }}
      onClick={(event) => {
        event.stopPropagation();
        onOpen(attempt);
      }}
    >
      {children}
    </Button>
  );
}

const attemptMetrics = [
  { field: 'time', label: 'time', unit: 'ms', icon: 'mdi:timer-outline', flex: 0.5 },
  { field: 'memory', label: 'memory', unit: 'kb', icon: 'mdi:memory', flex: 0.5 },
  { field: 'sourceCodeSize', label: 'size', unit: 'bytes', icon: 'mdi:code-tags', flex: 0.4 },
] as const;

const AttemptMetricLabel = ({ label, icon }: { label: string; icon: string }) => (
  <Stack direction="row" alignItems="center" gap={0.5} color="text.secondary">
    <IconifyIcon icon={icon} fontSize={15} aria-hidden sx={{ flexShrink: 0 }} />
    <Typography component="span" variant="caption" fontWeight={600} noWrap>
      {label}
    </Typography>
  </Stack>
);

const AttemptMetricValue = ({
  value,
  unit,
  format,
}: {
  value?: number | null;
  unit: string;
  format: (value: number) => string;
}) => (
  <Stack
    component="span"
    direction="row"
    alignItems="baseline"
    gap={0.5}
    sx={{ fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}
  >
    <Typography
      component="span"
      variant="body2"
      fontWeight={650}
      color={value == null ? 'text.secondary' : 'text.primary'}
    >
      {value == null ? '—' : format(value)}
    </Typography>
    {value != null && (
      <Typography component="span" variant="caption" color="text.secondary">
        {unit}
      </Typography>
    )}
  </Stack>
);

const ProblemsAttemptsTable = ({
  renderRows,
  attempts,
  total,
  paginationModel,
  onPaginationChange,
  isLoading,
  onRerun,
  showProblemColumn = true,
  showContestTimeSubmitted = false,
  disableLockedAttemptDetails = false,
  getProblemLink,
  isFiltered,
  mobileCards = false,
  surface = 'standalone',
  paginationStyle = 'table',
  paginationPageKey,
}: ProblemsAttemptsTableProps) => {
  const { t, i18n } = useTranslation();
  const { format: formatMetric } = useMemo(
    () => createNumberFormatter({ maximumFractionDigits: 2 }, i18n.language),
    [i18n.language],
  );
  const theme = useTheme();
  const isPhone = useMediaQuery(theme.breakpoints.down('sm'));
  const { currentUser } = useAuth();
  const currentUsername = currentUser?.username;
  const stableRowCount = useStableGridRowCount(total, Boolean(isLoading));
  const paginationSlot = paginationPageKey ? RouteDataGridListPagination : DataGridListPagination;
  const MobilePagination = paginationPageKey ? RouteListPagination : ListPagination;
  const [rows, setRows] = useState<AttemptListItem[]>(attempts ?? []);
  const [lastUpdatedAttempt, setLastUpdatedAttempt] = useState<AttemptListItem | null>(null);
  const [selectedAttempt, setSelectedAttempt] = useState<AttemptListItem | null>(null);
  const [protocolAttempt, setProtocolAttempt] = useState<AttemptListItem | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isProtocolOpen, setIsProtocolOpen] = useState(false);
  const trackedIdsRef = useRef<number[]>([]);
  const rowsRef = useRef<AttemptListItem[]>(attempts ?? []);

  useEffect(() => {
    const nextRows = attempts ?? [];
    const previousVerdicts = new Map(
      rowsRef.current.map((attempt) => [attempt.id, attempt.verdict]),
    );
    rowsRef.current = nextRows;
    setRows(nextRows);

    let firstAcceptance: AttemptListItem | undefined;
    for (const attempt of nextRows) {
      if (reportAttemptVerdict(attempt, currentUsername, previousVerdicts.get(attempt.id))) {
        firstAcceptance ??= attempt;
      }
    }
    if (firstAcceptance) setLastUpdatedAttempt(firstAcceptance);

    if (selectedAttempt) {
      const freshAttempt = (attempts ?? []).find((item) => item.id === selectedAttempt.id);
      if (freshAttempt) {
        setSelectedAttempt((prev) => (prev ? { ...prev, ...freshAttempt } : prev));
      }
    }

    if (protocolAttempt) {
      const freshProtocolAttempt = (attempts ?? []).find((item) => item.id === protocolAttempt.id);
      if (freshProtocolAttempt) {
        setProtocolAttempt((prev) => (prev ? { ...prev, ...freshProtocolAttempt } : prev));
      }
    }
  }, [attempts, selectedAttempt?.id, protocolAttempt?.id, currentUsername]);

  useEffect(() => {
    if (!currentUser?.username) {
      trackedIdsRef.current = [];
      return;
    }

    const newIds = (attempts ?? []).map((attempt) => attempt.id);
    const previousIds = trackedIdsRef.current;

    const added = newIds.filter((id) => !previousIds.includes(id));
    const removed = previousIds.filter((id) => !newIds.includes(id));

    added.forEach((id) => wsService.send('attempt-add', id));
    removed.forEach((id) => wsService.send('attempt-delete', id));

    trackedIdsRef.current = newIds;
    wsService.send('lang-change', i18n.language);
  }, [attempts, currentUser?.username, i18n.language]);

  useEffect(
    () => () => {
      trackedIdsRef.current.forEach((id) => wsService.send('attempt-delete', id));
    },
    [],
  );

  useEffect(() => {
    if (!currentUsername) return undefined;

    const unsubscribe = subscribeToAttemptUpdates((payload) => {
      const currentAttempt = rowsRef.current.find((attempt) => attempt.id === payload.id);
      if (!currentAttempt) return;

      const updatedAttempt: AttemptListItem = {
        ...currentAttempt,
        verdict: payload.verdict,
        verdictTitle: payload.verdictTitle,
        testCaseNumber: payload.testCaseNumber,
        time: payload.time ?? undefined,
        memory: payload.memory ?? undefined,
        balls: payload.balls ?? undefined,
        judgeSummary: payload.judgeSummary,
        canViewProtocol: payload.canViewProtocol ?? currentAttempt.canViewProtocol,
      };

      rowsRef.current = rowsRef.current.map((attempt) =>
        attempt.id === payload.id ? updatedAttempt : attempt,
      );
      setRows(rowsRef.current);

      if (updatedAttempt.user.username === currentUsername) {
        setLastUpdatedAttempt(updatedAttempt);
        reportAttemptVerdict(updatedAttempt, currentUsername, currentAttempt.verdict);
      }

      setSelectedAttempt((prev) =>
        prev && prev.id === updatedAttempt.id ? { ...prev, ...updatedAttempt } : prev,
      );
      setProtocolAttempt((prev) => (prev?.id === updatedAttempt.id ? updatedAttempt : prev));
    });

    return unsubscribe;
  }, [currentUsername]);

  const feedbackAttempt =
    lastUpdatedAttempt?.user.username === currentUsername ? lastUpdatedAttempt : null;

  const handleOpenDetail = useCallback((attempt: AttemptListItem) => {
    setSelectedAttempt(attempt);
    setIsDetailOpen(true);
  }, []);

  const handleOpenProtocol = useCallback((attempt: AttemptListItem) => {
    if (!canOpenAttemptProtocol(attempt)) return;
    setProtocolAttempt(attempt);
    setIsProtocolOpen(true);
  }, []);

  const handleCloseDetail = useCallback(() => {
    setIsDetailOpen(false);
    setSelectedAttempt(null);
  }, []);

  const handleCloseProtocol = useCallback(() => {
    setIsProtocolOpen(false);
    setProtocolAttempt(null);
  }, []);

  const handleAttemptUpdated = useCallback(
    (attemptId: number, changes: Partial<AttemptListItem>) => {
      setRows((prev) =>
        prev.map((item) => (item.id === attemptId ? { ...item, ...changes } : item)),
      );
      setSelectedAttempt((prev) =>
        prev && prev.id === attemptId ? { ...prev, ...changes } : prev,
      );
      setProtocolAttempt((prev) =>
        prev && prev.id === attemptId ? { ...prev, ...changes } : prev,
      );
      onRerun?.();
    },
    [onRerun],
  );

  const formatDateTime = useCallback((value?: string) => {
    if (!value) return '--';
    return formatCalendarDateTime(value, value);
  }, []);

  const canOpenAttemptDetail = useCallback(
    (attempt: AttemptListItem) => !disableLockedAttemptDetails || attempt.canView !== false,
    [disableLockedAttemptDetails],
  );

  const handleRerun = useCallback(
    async (attemptId: number) => {
      await rerunProblemAttempt(attemptId);
      onRerun?.();
    },
    [onRerun],
  );

  const renderVerdict = useCallback(
    (row: AttemptListItem) => (
      <VerdictControl attempt={row} onOpen={handleOpenProtocol}>
        <AttemptVerdict
          verdict={row.verdict as VerdictKey | undefined}
          title={row.verdictTitle || t('problems.attempts.unknownVerdict')}
          testCaseNumber={row.testCaseNumber}
          summary={row.judgeSummary}
          balls={row.balls}
          showBalls={['grader', 'ioi'].includes(row.judgeSummary?.mode ?? '')}
          showVerdictWithScore
        />
      </VerdictControl>
    ),
    [handleOpenProtocol, t],
  );

  const columns: GridColDef<AttemptListItem>[] = useMemo(() => {
    if (renderRows) return [];
    const baseColumns: GridColDef<AttemptListItem>[] = [
      {
        field: 'id',
        headerName: t('problems.attempts.columns.id'),
        minWidth: 90,
        flex: 0.4,
        sortable: false,
        headerAlign: 'center',
        renderCell: ({ row }) =>
          canOpenAttemptDetail(row) ? (
            <Button
              color="primary"
              size="small"
              onClick={(event) => {
                event.stopPropagation();
                handleOpenDetail(row);
              }}
              sx={{
                fontWeight: 700,
                textTransform: 'none',
                minWidth: 0,
                p: 0,
              }}
            >
              #{row.id}
            </Button>
          ) : (
            <Typography variant="body2" color="text.secondary" fontWeight={700}>
              #{row.id}
            </Typography>
          ),
      },
      {
        field: 'created',
        headerName: t('problems.attempts.columns.submitted'),
        minWidth: 160,
        flex: 0.8,
        sortable: false,
        renderCell: ({ row }) => (
          <Chip
            label={
              showContestTimeSubmitted && row.contestTime
                ? row.contestTime
                : formatDateTime(row.created)
            }
          />
        ),
      },
      {
        field: 'lang',
        headerName: t('problems.attempts.columns.lang'),
        minWidth: 80,
        flex: 0.5,
        sortable: false,
        renderCell: ({ row }) => <AttemptLanguage lang={row.lang} langFull={row.langFull} />,
      },
      {
        field: 'user',
        headerName: t('problems.attempts.columns.user'),
        minWidth: 100,
        flex: 1,
        sortable: false,
        renderCell: ({ row }) => (
          <UserPopover username={row.user.username}>
            <Typography sx={{ textDecoration: 'none', color: 'primary.main', fontWeight: 500 }}>
              {row.user.username}
            </Typography>
          </UserPopover>
        ),
      },
      {
        field: 'problemTitle',
        headerName: t('problems.attempts.columns.problem'),
        minWidth: 150,
        flex: 1.4,
        sortable: false,
        renderCell: ({ row }) => (
          <Typography
            component={RouterLink}
            to={getProblemLink?.(row) ?? getDefaultProblemLink(row)}
            sx={{ textDecoration: 'none', color: 'text.primary', fontWeight: 500 }}
          >
            {row.contestProblemSymbol
              ? `${row.contestProblemSymbol}. ${row.problemTitle}`
              : `${row.problemId}. ${row.problemTitle}`}
          </Typography>
        ),
      },
      {
        field: 'verdictTitle',
        headerName: t('problems.attempts.columns.verdict'),
        minWidth: 128,
        flex: 0.7,
        sortable: false,
        renderCell: ({ row }) => renderVerdict(row),
      },
      ...attemptMetrics.map<GridColDef<AttemptListItem>>(({ field, label, unit, flex }) => ({
        field,
        headerName: t(`problems.attempts.columns.${label}`),
        minWidth: 80,
        flex,
        sortable: false,
        align: 'right',
        headerAlign: 'right',
        renderCell: ({ row }) => (
          <AttemptMetricValue
            value={row[field]}
            unit={t(`problems.attempts.${unit}`)}
            format={formatMetric}
          />
        ),
      })),
    ];

    if (!showProblemColumn) {
      const problemColumnIndex = baseColumns.findIndex((column) => column.field === 'problemTitle');
      if (problemColumnIndex !== -1) {
        baseColumns.splice(problemColumnIndex, 1);
      }
    }

    if (currentUser?.isSuperuser) {
      baseColumns.push({
        field: 'actions',
        headerName: '',
        width: 40,
        sortable: false,
        renderCell: ({ row }) => (
          <Tooltip title={t('problems.attempts.rerun')}>
            <IconButton size="small" color="primary" onClick={() => handleRerun(row.id)}>
              <IconifyIcon icon="mdi:refresh" />
            </IconButton>
          </Tooltip>
        ),
      });
    }
    return baseColumns;
  }, [
    currentUser?.isSuperuser,
    showContestTimeSubmitted,
    showProblemColumn,
    t,
    formatDateTime,
    formatMetric,
    canOpenAttemptDetail,
    handleOpenDetail,
    renderVerdict,
    renderRows,
    handleRerun,
    getProblemLink,
  ]);

  return (
    <>
      {renderRows ? (
        renderRows({
          metrics: attemptMetrics,
          rows,
          openDetail: handleOpenDetail,
          renderVerdict,
          rerun: currentUser?.isSuperuser ? handleRerun : undefined,
        })
      ) : mobileCards && isPhone ? (
        <Stack data-list-start spacing={0.75} sx={{ mb: 2 }}>
          {isLoading && rows.length === 0 ? (
            Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} variant="rounded" height={100} sx={{ borderRadius: 2.5 }} />
            ))
          ) : rows.length === 0 ? (
            <EmptyState
              title={t('common.dataGrid.noRows.problemAttempts')}
              description={t(
                isFiltered
                  ? 'common.dataGrid.emptyState.filteredDescription'
                  : 'common.dataGrid.emptyState.description',
              )}
              kind={isFiltered ? 'search' : 'empty'}
              compact
            />
          ) : (
            rows.map((row) => (
              <Box
                key={row.id}
                component="article"
                sx={{
                  px: 1.5,
                  py: 1.25,
                  borderRadius: 2.5,
                  bgcolor: alpha(
                    theme.palette.text.primary,
                    theme.palette.mode === 'dark' ? 0.08 : 0.035,
                  ),
                }}
              >
                <Stack spacing={0.75}>
                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    spacing={1}
                  >
                    <Stack direction="row" alignItems="center" spacing={1} minWidth={0}>
                      {canOpenAttemptDetail(row) ? (
                        <Button
                          onClick={() => handleOpenDetail(row)}
                          sx={{ minWidth: 0, p: 0, fontSize: 13, fontWeight: 800 }}
                        >
                          #{row.id}
                        </Button>
                      ) : (
                        <Typography color="text.secondary" fontSize={13} fontWeight={800}>
                          #{row.id}
                        </Typography>
                      )}
                      <UserPopover username={row.user.username}>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          noWrap
                          sx={{ minWidth: 0, maxWidth: 112, cursor: 'pointer' }}
                        >
                          {row.user.username}
                        </Typography>
                      </UserPopover>
                    </Stack>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ flexShrink: 0, fontSize: 11.5, whiteSpace: 'nowrap' }}
                    >
                      {showContestTimeSubmitted && row.contestTime
                        ? row.contestTime
                        : formatUserDateTime(
                            row.created,
                            'compactDateTimeNoComma',
                            row.created ?? '--',
                          )}
                    </Typography>
                  </Stack>
                  {showProblemColumn ? (
                    <Typography
                      component={RouterLink}
                      to={getProblemLink?.(row) ?? getDefaultProblemLink(row)}
                      color="text.primary"
                      fontSize={13}
                      fontWeight={700}
                      sx={{ textDecoration: 'none', lineHeight: 1.35 }}
                    >
                      {row.contestProblemSymbol
                        ? `${row.contestProblemSymbol}. ${row.problemTitle}`
                        : `${row.problemId}. ${row.problemTitle}`}
                    </Typography>
                  ) : null}
                  <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
                    <VerdictControl attempt={row} onOpen={handleOpenProtocol}>
                      <AttemptVerdict
                        verdict={row.verdict as VerdictKey | undefined}
                        title={row.verdictTitle || t('problems.attempts.unknownVerdict')}
                        testCaseNumber={row.testCaseNumber}
                        summary={row.judgeSummary}
                        balls={row.balls}
                        showBalls={['grader', 'ioi'].includes(row.judgeSummary?.mode ?? '')}
                        variant="filled"
                        size="small"
                        sx={{
                          height: 23,
                          flexShrink: 0,
                          border: 0,
                          fontSize: 11,
                          '& .MuiChip-label': { px: 0.9 },
                          '&.MuiChip-colorDefault': {
                            bgcolor: 'action.selected',
                            color: 'text.secondary',
                          },
                          '&.MuiChip-colorSuccess': {
                            bgcolor: alpha(theme.palette.success.main, 0.12),
                            color: 'success.main',
                          },
                          '&.MuiChip-colorError': {
                            bgcolor: alpha(theme.palette.error.main, 0.12),
                            color: 'error.main',
                          },
                          '&.MuiChip-colorWarning': {
                            bgcolor: alpha(theme.palette.warning.main, 0.13),
                            color: 'warning.main',
                          },
                          '&.MuiChip-colorSecondary': {
                            bgcolor: alpha(theme.palette.secondary.main, 0.12),
                            color: 'secondary.main',
                          },
                        }}
                      />
                      <Typography
                        component="span"
                        sx={{
                          minWidth: 0,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          color: 'text.primary',
                          fontSize: 13,
                          fontWeight: 700,
                        }}
                      >
                        {row.verdictTitle || t('problems.attempts.unknownVerdict')}
                      </Typography>
                    </VerdictControl>
                    {currentUser?.isSuperuser ? (
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleRerun(row.id)}
                        aria-label={t('problems.attempts.rerun')}
                        sx={{ width: 28, height: 28, flexShrink: 0 }}
                      >
                        <IconifyIcon icon="mdi:refresh" fontSize={18} />
                      </IconButton>
                    ) : null}
                  </Stack>
                  <Stack direction="row" alignItems="center" spacing={0.75} minWidth={0}>
                    <AttemptLanguage lang={row.lang} langFull={row.langFull} size={18} />
                    <Typography variant="caption" color="text.secondary" noWrap fontWeight={600}>
                      {row.langFull || row.lang?.toUpperCase() || '—'}
                    </Typography>
                  </Stack>
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                      mt: 0.5,
                      border: 1,
                      borderColor: 'divider',
                      borderRadius: 1.5,
                      bgcolor: 'background.elevation1',
                    }}
                  >
                    {attemptMetrics.map(({ field, label, unit, icon }) => (
                      <Stack
                        key={field}
                        gap={0.25}
                        sx={{ px: 1, py: 0.75, '& + &': { borderLeft: 1, borderColor: 'divider' } }}
                      >
                        <AttemptMetricLabel
                          label={t(`problems.attempts.columns.${label}`)}
                          icon={icon}
                        />
                        <AttemptMetricValue
                          value={row[field]}
                          unit={t(`problems.attempts.${unit}`)}
                          format={formatMetric}
                        />
                      </Stack>
                    ))}
                  </Box>
                </Stack>
              </Box>
            ))
          )}
          {stableRowCount > paginationModel.pageSize ? (
            <MobilePagination
              {...(paginationPageKey ? { pageKey: paginationPageKey } : {})}
              count={Math.ceil(stableRowCount / paginationModel.pageSize)}
              disabled={isLoading}
              page={paginationModel.page + 1}
              onChange={(page) => onPaginationChange({ ...paginationModel, page: page - 1 })}
            />
          ) : null}
        </Stack>
      ) : (
        <DataGrid
          className={surface === 'section' ? 'kep-data-grid-section' : undefined}
          slots={paginationStyle === 'list' ? { pagination: paginationSlot } : undefined}
          autoHeight
          disableColumnMenu
          disableColumnSelector
          disableRowSelectionOnClick
          rows={rows}
          columns={columns}
          localeText={{ noRowsLabel: t('common.dataGrid.noRows.problemAttempts') }}
          slotProps={{
            ...getDataGridNoRowsOverlaySlotProps({ filtered: isFiltered }),
            ...(paginationPageKey ? { pagination: { pageKey: paginationPageKey } } : {}),
          }}
          loading={isLoading}
          rowCount={stableRowCount}
          pageSizeOptions={[10, 20, 50]}
          paginationMode="server"
          paginationModel={paginationModel}
          onPaginationModelChange={onPaginationChange}
          sortingMode="server"
          disableColumnFilter
          sx={{
            mb: surface === 'section' ? 0 : 2,
            '& .MuiDataGrid-row--hovered': {
              backgroundColor: alpha(theme.palette.primary.main, 0.04),
            },
          }}
          getRowId={(row) => row.id}
        />
      )}

      {feedbackAttempt && (
        <Paper
          sx={{
            position: 'fixed',
            right: 24,
            bottom: 24,
            zIndex: (muiTheme) => muiTheme.zIndex.tooltip,
            p: 1.5,
            borderRadius: 2,
          }}
        >
          <AttemptVerdict
            verdict={feedbackAttempt.verdict as VerdictKey | undefined}
            title={feedbackAttempt.verdictTitle || t('problems.attempts.unknownVerdict')}
            testCaseNumber={feedbackAttempt.testCaseNumber}
            summary={feedbackAttempt.judgeSummary}
            balls={feedbackAttempt.balls}
            showBalls={['grader', 'ioi'].includes(feedbackAttempt.judgeSummary?.mode ?? '')}
            sx={{ fontWeight: 800 }}
          />
        </Paper>
      )}

      <AttemptDetailDialog
        open={isDetailOpen}
        attempt={selectedAttempt}
        onClose={handleCloseDetail}
        onOpenProtocol={handleOpenProtocol}
        onAttemptUpdated={handleAttemptUpdated}
      />
      <AttemptProtocolDialog
        open={isProtocolOpen && canOpenAttemptProtocol(protocolAttempt)}
        attempt={protocolAttempt}
        onClose={handleCloseProtocol}
        onAttemptUpdated={handleAttemptUpdated}
      />
    </>
  );
};

export default ProblemsAttemptsTable;
