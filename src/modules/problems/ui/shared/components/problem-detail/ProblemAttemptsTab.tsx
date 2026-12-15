import { useTranslation } from 'react-i18next';
import {
  Box,
  Button,
  IconButton,
  MenuItem,
  Select,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import { useAuth } from 'app/providers/AuthProvider';
import type { useProblemDetailPage } from 'modules/problems/application/hooks/useProblemDetailPage';
import { useAttemptVerdicts } from 'modules/problems/application/queries';
import type { ProblemDetail } from 'modules/problems/domain/entities/problem.entity';
import UserPopover from 'modules/users/ui/shared/components/UserPopover';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import EmptyState from 'shared/components/common/EmptyState';
import AttemptLanguage from 'shared/components/problems/AttemptLanguage';
import { ListLoadError } from 'shared/components/sections/common/FramedListPage';
import useResolvedRoutePage from 'shared/hooks/useResolvedRoutePage';
import { formatDateTime } from 'shared/lib/dateTime';
import { createNumberFormatter } from 'shared/lib/numberFormat';
import ProblemsAttemptsTable, { type AttemptRowsProps } from '../ProblemsAttemptsTable';
import { ActivityPagination, ActivitySkeleton, ProblemActivityHeading } from './ProblemActivity';

type Props = ReturnType<typeof useProblemDetailPage>['attemptView'] & { problem: ProblemDetail };

function AttemptRows({
  metrics,
  rows,
  openDetail,
  renderVerdict,
  rerun,
  mine,
}: AttemptRowsProps & { mine: boolean }) {
  const { t, i18n } = useTranslation();
  const { format } = createNumberFormatter({ maximumFractionDigits: 2 }, i18n.language);
  return (
    <Box
      sx={{
        fontVariantNumeric: 'tabular-nums',
        '& .attempt-line': {
          display: 'grid',
          alignItems: 'center',
          gridTemplateColumns: 'minmax(0,1fr) 96px minmax(235px,40%)',
          columnGap: 1,
          py: 1.3,
          px: 0.75,
          borderBottom: 1,
          borderColor: 'divider',
        },
        '& article:hover': { bgcolor: 'action.hover' },
        '& .attempt-metrics': {
          display: 'grid',
          gridTemplateColumns: '0.95fr 1.2fr 1fr',
          gap: 1,
          textAlign: 'right',
          alignItems: 'center',
        },
        '& .metric-icon': { display: 'none' },
        '& .attempt-labels': {
          fontSize: 12,
          color: 'text.secondary',
          fontWeight: 600,
          py: 0.9,
          bgcolor: 'background.elevation1',
        },
        '@container (max-width: 518px)': {
          '& .attempt-line': { gridTemplateColumns: 'minmax(0,1fr) auto', rowGap: 1, px: 0 },
          '& .attempt-labels': { display: 'none' },
          '& .attempt-metrics': {
            gridColumn: '1 / -1',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: 0.5,
          },
          '& .metric-icon': { display: 'inline-flex' },
        },
      }}
    >
      <Box className="attempt-line attempt-labels">
        <span>{t('problems.attempts.columns.submitted')}</span>
        <span>{t('problems.attempts.verdict')}</span>
        <Box className="attempt-metrics">
          {metrics.map(({ field, label }) => (
            <span key={field}>{t('problems.attempts.columns.' + label)}</span>
          ))}
        </Box>
      </Box>
      {rows.map((row) => {
        const language = row.langFull || row.lang?.toUpperCase() || '—';
        const display = mine ? language : row.user.username;
        return (
          <Box key={row.id} component="article" className="attempt-line">
            <Stack direction="row" gap={1.2} alignItems="center" minWidth={0}>
              <AttemptLanguage lang={row.lang} langFull={language} size={25} />
              <Box minWidth={0}>
                <Stack direction="row" gap={0.8} alignItems="center" minWidth={0}>
                  <Button
                    size="small"
                    onClick={() => openDetail(row)}
                    title={language}
                    sx={{
                      minWidth: 0,
                      p: 0,
                      flexShrink: 0,
                      fontWeight: 700,
                      fontSize: 13,
                      lineHeight: 1.7,
                    }}
                  >
                    #{row.id}
                  </Button>
                  {mine ? (
                    <Typography noWrap title={display} fontSize={13} fontWeight={600}>
                      {display}
                    </Typography>
                  ) : (
                    <UserPopover
                      username={row.user.username}
                      sx={{ minWidth: 0, maxWidth: '100%' }}
                    >
                      <Typography
                        component="span"
                        noWrap
                        sx={{
                          display: 'block',
                          fontSize: 13,
                          fontWeight: 600,
                          color: 'text.primary',
                        }}
                      >
                        {display}
                      </Typography>
                    </UserPopover>
                  )}
                </Stack>
                <Typography
                  component="time"
                  dateTime={row.created}
                  title={formatDateTime(row.created, 'activityDateTime')}
                  color="text.secondary"
                  fontSize={12}
                  sx={{ display: 'block', lineHeight: 1.55 }}
                >
                  {formatDateTime(row.created, 'compactDateTimeNoComma')}
                </Typography>
              </Box>
            </Stack>
            <Stack
              direction="row"
              alignItems="center"
              gap={0.25}
              sx={{ '& .MuiChip-root': { fontSize: 12 }, '& .MuiButton-root': { minHeight: 30 } }}
            >
              {renderVerdict(row)}
              {rerun && (
                <Tooltip title={t('problems.attempts.rerun')}>
                  <IconButton
                    size="small"
                    aria-label={t('problems.attempts.rerun')}
                    onClick={() => rerun(row.id)}
                  >
                    <IconifyIcon icon="mdi:refresh" fontSize={16} />
                  </IconButton>
                </Tooltip>
              )}
            </Stack>
            <Box className="attempt-metrics">
              {metrics.map(({ field: key, icon, label, unit }) => (
                <Stack
                  key={key}
                  direction="row"
                  justifyContent="flex-end"
                  alignItems="center"
                  gap={0.45}
                  title={t('problems.attempts.columns.' + label)}
                  sx={{ fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap' }}
                >
                  <IconifyIcon
                    className="metric-icon"
                    icon={icon}
                    color="text.secondary"
                    fontSize={15}
                  />
                  {row[key] == null ? (
                    '—'
                  ) : (
                    <>
                      {format(row[key])}
                      <Typography component="span" fontSize={11} color="text.secondary">
                        {t('problems.attempts.' + unit)}
                      </Typography>
                    </>
                  )}
                </Stack>
              ))}
            </Box>
          </Box>
        );
      })}
    </Box>
  );
}

function AttemptFilter({
  value,
  onChange,
  label,
  empty,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  label: string;
  empty: string;
  options: { value: string; label: string }[];
}) {
  return (
    <Select
      variant="standard"
      disableUnderline
      size="small"
      displayEmpty
      value={value}
      onChange={(event) => onChange(event.target.value)}
      renderValue={(selected) =>
        options.find((x) => x.value === selected)?.label || selected || label
      }
      inputProps={{ 'aria-label': label }}
      sx={{
        height: 36,
        minWidth: 0,
        flex: 1,
        fontSize: 13,
        bgcolor: value ? 'primary.lighter' : 'action.hover',
        color: value ? 'primary.main' : 'text.primary',
        borderRadius: 2,
        '& .MuiSelect-select': { pl: 1.25, pr: '28px !important' },
        '& .MuiSelect-icon': { right: 6 },
      }}
    >
      <MenuItem value="">{empty}</MenuItem>
      {value && !options.some((x) => x.value === value) && (
        <MenuItem value={value}>{value}</MenuItem>
      )}
      {options.map((item) => (
        <MenuItem key={item.value} value={item.value}>
          {item.label}
        </MenuItem>
      ))}
    </Select>
  );
}

export default function ProblemAttemptsTab({ problem, route, query }: Props) {
  const { t } = useTranslation();
  const { currentUser } = useAuth();
  const { data: verdicts = [] } = useAttemptVerdicts();
  const { data, isLoading, isValidating, error, mutate } = query;
  const { myAttemptsOnly, attemptsLangFilter, attemptsVerdictFilter, attemptsPagination } = route;
  const mine = Boolean(currentUser && myAttemptsOnly);
  const showLanguage = problem.availableLanguages.length > 1 || Boolean(attemptsLangFilter);
  const filtered = Boolean(attemptsLangFilter || attemptsVerdictFilter);
  const refresh = () => void mutate().catch(() => undefined);
  useResolvedRoutePage(error || isLoading ? undefined : data?.page, 'attemptsPage');
  return (
    <Box data-list-start>
      <ProblemActivityHeading problem={problem} count={data?.total} />
      <Stack
        direction="row"
        alignItems="center"
        gap={1}
        mb={1.75}
        sx={{
          '@container (max-width: 466px)': {
            flexWrap: 'wrap',
            ...(currentUser && showLanguage && { '& .filters': { order: 3, flexBasis: '100%' } }),
          },
        }}
      >
        {currentUser && (
          <Button
            size="small"
            variant={mine ? 'soft' : 'text'}
            color={mine ? 'primary' : 'inherit'}
            aria-pressed={mine}
            onClick={route.handleToggleMyAttempts}
            startIcon={
              <IconifyIcon icon={mine ? 'mdi:account-check-outline' : 'mdi:account-outline'} />
            }
            sx={{
              height: 36,
              borderRadius: 2,
              px: 1.25,
              textTransform: 'none',
              whiteSpace: 'nowrap',
            }}
          >
            {t('problems.detail.onlyMyAttempts')}
          </Button>
        )}
        <Stack
          className="filters"
          direction="row"
          gap={1}
          sx={{
            flex: 1,
            minWidth: 0,
          }}
        >
          {showLanguage && (
            <AttemptFilter
              label={t('problems.attempts.language')}
              empty={t('problems.attempts.anyLanguage')}
              value={attemptsLangFilter}
              onChange={route.handleAttemptsLangFilterChange}
              options={problem.availableLanguages.map((l) => ({
                value: l.lang,
                label: l.langFull || l.lang,
              }))}
            />
          )}
          <AttemptFilter
            label={t('problems.attempts.verdict')}
            empty={t('problems.attempts.anyVerdict')}
            value={attemptsVerdictFilter}
            onChange={route.handleAttemptsVerdictFilterChange}
            options={verdicts.map((v) => ({ value: String(v.value), label: v.label }))}
          />
        </Stack>
        <Stack direction="row" ml="auto" gap={0.25}>
          {filtered && (
            <Tooltip title={t('problems.activity.clear')}>
              <IconButton
                aria-label={t('problems.activity.clear')}
                onClick={route.clearAttemptFilters}
                sx={{ width: 34, height: 36 }}
              >
                <IconifyIcon icon="mdi:filter-remove-outline" fontSize={19} />
              </IconButton>
            </Tooltip>
          )}
          <Tooltip title={t('problems.detail.refresh')}>
            <span>
              <IconButton
                disabled={isValidating}
                aria-label={t('problems.detail.refresh')}
                onClick={refresh}
                sx={{ width: 34, height: 36 }}
              >
                <IconifyIcon icon="mdi:refresh" fontSize={20} />
              </IconButton>
            </span>
          </Tooltip>
        </Stack>
      </Stack>
      {error ? (
        <ListLoadError onRetry={refresh} />
      ) : isLoading || !data ? (
        <ActivitySkeleton />
      ) : !data.data.length ? (
        <EmptyState
          compact
          kind={filtered ? 'search' : 'empty'}
          title={t('common.dataGrid.noRows.problemAttempts')}
          action={
            filtered || mine ? (
              <Button
                size="small"
                onClick={filtered ? route.clearAttemptFilters : () => route.showAttempts()}
              >
                {t(filtered ? 'problems.activity.clear' : 'problems.activity.allAttempts')}
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <ProblemsAttemptsTable
            attempts={data.data}
            total={data.total}
            paginationModel={attemptsPagination}
            onPaginationChange={route.onAttemptsPaginationChange}
            showProblemColumn={false}
            onRerun={refresh}
            renderRows={(rowProps) => <AttemptRows {...rowProps} mine={mine} />}
          />
          <ActivityPagination
            model={attemptsPagination}
            total={data.total}
            onChange={route.onAttemptsPaginationChange}
            pageKey="attemptsPage"
          />
        </>
      )}
    </Box>
  );
}
