import { useTranslation } from 'react-i18next';
import { Avatar, Box, Button, Stack, Tooltip, Typography } from '@mui/material';
import { useAuth } from 'app/providers/AuthProvider';
import { useProblemSolvers } from 'modules/problems/application/queries';
import type {
  ProblemDetail,
  ProblemSolversOrdering,
} from 'modules/problems/domain/entities/problem.entity';
import UserPopover from 'modules/users/ui/shared/components/UserPopover';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import EmptyState from 'shared/components/common/EmptyState';
import ContestsRatingChip from 'shared/components/rating/ContestsRatingChip';
import { ListLoadError } from 'shared/components/sections/common/FramedListPage';
import useResolvedRoutePage from 'shared/hooks/useResolvedRoutePage';
import useRouteQueryState from 'shared/hooks/useRouteQueryState';
import { formatDateTime } from 'shared/lib/dateTime';
import { createNumberFormatter } from 'shared/lib/numberFormat';
import { enumParam, numberParam } from 'shared/lib/queryParams';
import { ActivityPagination, ActivitySkeleton, ProblemActivityHeading } from './ProblemActivity';

const orderingKeys = ['-latest_solved_at', '-rating', 'shortest_code_size'] as const;
const orderingLabels: Record<ProblemSolversOrdering, [string, string]> = {
  '-latest_solved_at': ['mdi:clock-outline', 'problems.activity.latest'],
  '-rating': ['mdi:chart-line', 'problems.rating.columns.rating'],
  shortest_code_size: ['mdi:code-tags', 'problems.activity.shortest'],
};

const listStyles = {
  fontVariantNumeric: 'tabular-nums',
  '& .solver-row': {
    display: 'grid',
    gridTemplateColumns: '28px minmax(0,1fr) 13% 12% 13% 19%',
    alignItems: 'center',
    gap: 1,
    borderBottom: 1,
    borderColor: 'divider',
    py: 1.25,
    px: 0.75,
    fontSize: 13,
    fontWeight: 600,
    textAlign: 'right',
  },
  '& .solver-name': { textAlign: 'left', minWidth: 0 },
  '& .solver-head': {
    fontSize: 12,
    color: 'text.secondary',
    bgcolor: 'background.elevation1',
    py: 1,
    lineHeight: 1.3,
  },
  '& .solver-rank': { color: 'text.secondary', fontSize: 12, textAlign: 'left', fontWeight: 500 },
  '& .mini-date': { display: 'none' },
  '& article:hover': { bgcolor: 'action.hover' },
  '@container (max-width: 514px)': {
    '& .solver-row': { gridTemplateColumns: 'minmax(0,1fr) 63px 54px 70px', gap: 0.65, px: 0 },
    '& .solver-rank, & .solver-date': { display: 'none' },
    '& .mini-date': { display: 'block', fontSize: 11, lineHeight: 1.55, overflowWrap: 'anywhere' },
    '& .solver-head': { fontSize: 11 },
  },
  '@container (max-width: 370px)': {
    '& .solver-row': { gridTemplateColumns: 'minmax(0,1fr) 46px 49px 53px', fontSize: 12 },
    '& .solver-head': { fontSize: 10, overflowWrap: 'anywhere' },
    '& .rating-emblem, & .solver-avatar': { display: 'none' },
  },
};

export const ProblemSolversTab = ({ problem }: { problem: ProblemDetail }) => {
  const { t, i18n } = useTranslation();
  const { currentUser } = useAuth();
  const { format } = createNumberFormatter({}, i18n.language);
  const { state, patchState } = useRouteQueryState({
    defaults: {
      solversOrdering: '-latest_solved_at' as ProblemSolversOrdering,
      solversPage: 1,
      solversPageSize: 10,
    },
    schema: {
      solversOrdering: enumParam(orderingKeys),
      solversPage: numberParam({ min: 1 }),
      solversPageSize: numberParam({ min: 1, max: 50 }),
    },
    historyByKey: { solversPage: 'push' },
  });
  const { solversOrdering: ordering, solversPage: page, solversPageSize: pageSize } = state;
  const { data, error, isLoading, mutate } = useProblemSolvers(problem.id, {
    ordering,
    page,
    pageSize,
  });
  useResolvedRoutePage(error || isLoading ? undefined : data?.page, 'solversPage');
  return (
    <Box data-list-start>
      <ProblemActivityHeading problem={problem} count={data?.total ?? problem.solved} solvers />
      <Stack
        direction="row"
        alignItems="center"
        gap={0.5}
        mb={1.75}
        role="group"
        aria-label={t('problems.activity.sort')}
        sx={{
          bgcolor: 'action.hover',
          borderRadius: 2.5,
          p: 0.5,
          width: 'fit-content',
          maxWidth: '100%',
          '@container (max-width: 410px)': {
            width: '100%',
            '& .MuiButton-root': { px: 0.5, flex: '1 1 auto', fontSize: 12 },
            '& .MuiButton-startIcon': { display: 'none' },
          },
        }}
      >
        {orderingKeys.map((value) => {
          const [icon, key] = orderingLabels[value];
          const active = ordering === value;
          return (
            <Button
              key={value}
              size="small"
              color={active ? 'primary' : 'inherit'}
              variant={active ? 'soft' : 'text'}
              onClick={() => {
                if (!active) patchState({ solversOrdering: value, solversPage: 1 });
              }}
              aria-pressed={active}
              startIcon={<IconifyIcon icon={icon} />}
              sx={{
                px: 1.5,
                minWidth: 0,
                minHeight: 32,
                borderRadius: 1.75,
                fontSize: 13,
                textTransform: 'none',
                fontWeight: 600,
                lineHeight: 1.25,
                ...(!active && { color: 'text.secondary' }),
              }}
            >
              {t(key)}
            </Button>
          );
        })}
      </Stack>
      {error ? (
        <ListLoadError onRetry={() => void mutate().catch(() => undefined)} />
      ) : isLoading || !data ? (
        <ActivitySkeleton />
      ) : !data.data.length ? (
        <EmptyState title={t('problems.detail.noSolvers')} compact />
      ) : (
        <>
          <Box sx={listStyles}>
            <Box className="solver-row solver-head">
              <span className="solver-rank">#</span>
              <span className="solver-name">{t('problems.detail.user')}</span>
              <span>{t('problems.rating.columns.rating')}</span>
              <Tooltip title={t('problems.detail.attemptsToSolve')}>
                <span>{t('problems.activity.tries')}</span>
              </Tooltip>
              <Tooltip title={t('problems.activity.charCount')}>
                <span>{t('problems.activity.chars')}</span>
              </Tooltip>
              <span className="solver-date">{t('problems.activity.lastAc')}</span>
            </Box>
            {data.data.map((row, index) => {
              const me = row.username === currentUser?.username;
              const timestamp = row.latestSolvedAt || row.firstSolvedAt;
              const date = (
                <Tooltip title={formatDateTime(timestamp, 'activityDateTime')}>
                  <Box component="time" dateTime={timestamp}>
                    {formatDateTime(timestamp, 'compactDateTime')}
                  </Box>
                </Tooltip>
              );
              return (
                <Box
                  component="article"
                  className="solver-row"
                  key={row.userId || row.username}
                  sx={{ bgcolor: me ? 'action.selected' : undefined }}
                >
                  <span className="solver-rank">
                    {format((data.page - 1) * pageSize + index + 1)}
                  </span>
                  <div className="solver-name">
                    <UserPopover username={row.username} avatar={row.avatar} sx={{ gap: 1 }}>
                      <Avatar
                        className="solver-avatar"
                        alt={row.username}
                        src={row.avatar}
                        sx={{ width: 30, height: 30, fontSize: 13 }}
                      >
                        {row.username.charAt(0).toUpperCase()}
                      </Avatar>
                      <Box minWidth={0}>
                        <Typography
                          noWrap
                          sx={{
                            fontWeight: 650,
                            fontSize: 13,
                            color: me ? 'primary.main' : 'text.primary',
                          }}
                        >
                          {row.username}
                        </Typography>
                        <Box color="text.secondary" className="mini-date">
                          {date}
                        </Box>
                      </Box>
                    </UserPopover>
                  </div>
                  <Stack
                    direction="row"
                    gap={0.5}
                    alignItems="center"
                    justifyContent="flex-end"
                    color={ordering === '-rating' ? 'primary.main' : 'text.primary'}
                  >
                    <ContestsRatingChip
                      className="rating-emblem"
                      title={row.ratingTitle}
                      imgSize={17}
                    />
                    {row.rating ?? '—'}
                  </Stack>
                  <Box color={row.attemptsToSolve === 1 ? 'success.main' : 'text.primary'}>
                    {row.attemptsToSolve == null ? '—' : format(row.attemptsToSolve)}
                  </Box>
                  <Box color={ordering === 'shortest_code_size' ? 'primary.main' : 'text.primary'}>
                    {row.shortestCodeSize == null ? '—' : format(row.shortestCodeSize)}
                  </Box>
                  <Box
                    className="solver-date"
                    fontSize={12}
                    color="text.secondary"
                    fontWeight={500}
                  >
                    {date}
                  </Box>
                </Box>
              );
            })}
          </Box>
          <ActivityPagination
            total={data.total}
            model={{ page: page - 1, pageSize }}
            pageKey="solversPage"
            onChange={(model) =>
              patchState({ solversPage: model.page + 1, solversPageSize: model.pageSize })
            }
          />
        </>
      )}
    </Box>
  );
};
