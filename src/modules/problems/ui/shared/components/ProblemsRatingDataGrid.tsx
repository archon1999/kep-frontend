import { Fragment, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, ButtonBase, IconButton, MenuItem, Select, Stack, Tooltip } from '@mui/material';
import { yellow } from '@mui/material/colors';
import type { RatingModel } from 'modules/problems/application/hooks/useProblemsRatingPage';
import {
  type DifficultyKey,
  difficultyColorByKey,
  difficultyOptions,
} from 'modules/problems/config/difficulty';
import type { ProblemsRatingRow } from 'modules/problems/domain/entities/problem.entity';
import { type RatingMetric, ratingMetrics } from 'modules/problems/domain/utils/problem-rating';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import { RouteListPagination } from 'shared/components/sections/common/FramedListPage';
import { createNumberFormatter } from 'shared/lib/numberFormat';
import { RankingFeedback, RankingPlace, RankingTotal, RankingUser } from './ProblemRanking';

const difficultyAccent = (key: DifficultyKey) =>
  key === 'advanced' ? 'var(--rating-yellow)' : difficultyColorByKey[key] + '.main';

const styles = {
  '--rating-yellow': yellow[600],
  '[data-kep-color-scheme="light"] &': { '--rating-yellow': 'var(--kep-gold)' },
  width: '100%',
  borderSpacing: 0,
  // Fixed columns come first. The seven difficulty columns share the rest equally.
  tableLayout: 'fixed',
  fontVariantNumeric: 'tabular-nums',
  '& th,& td': {
    textAlign: 'right',
    px: 1,
    borderBottom: 1,
    borderColor: 'divider',
    py: 1.25,
    fontSize: 14,
  },
  '& thead': { position: 'sticky', top: 0, zIndex: 1 },
  '& th': {
    backgroundColor: 'background.elevation1',
    fontSize: 12,
    fontWeight: 600,
    color: 'text.secondary',
    py: 0,
    height: 48,
  },
  '& th:first-of-type,& td:first-of-type:not([colspan])': {
    pl: 'var(--kep-content-inset)',
    pr: 1.5,
  },
  '& .rank': { width: 94 },
  '& .name': { textAlign: 'left', width: '16%' },
  '& .score': { width: '9%' },
  '& .solved': { width: '7.5%' },
  '@container (min-width: 1121px)': {
    '& .score,& .solved,& .difficulty': { textAlign: 'center' },
    '& th .metric-sort': { justifyContent: 'center', textAlign: 'center' },
    '& .difficulty': { px: 0.125 },
    '& .difficulty .metric-sort': {
      fontSize: 'clamp(10.5px, 0.88cqi, 12px)',
      gap: 0.25,
      letterSpacing: '-0.015em',
    },
    '& .difficulty .metric-sort svg': { fontSize: '1em' },
  },
  '& tbody tr:hover': { bgcolor: 'action.hover' },
  '& tbody tr[data-highlight=true]': { bgcolor: 'action.selected' },
  '& .compact,& .narrow': { display: 'none' },
  '& .metric-sort': {
    width: '100%',
    minHeight: 46,
    justifyContent: 'flex-end',
    gap: 0.5,
    fontWeight: 650,
    fontSize: 'inherit',
    lineHeight: 1.15,
    whiteSpace: 'nowrap',
    textAlign: 'right',
  },
  '& .metric-sort:hover,& .metric-sort:focus-visible': {
    color: 'primary.main',
    textDecoration: 'underline',
    textUnderlineOffset: '4px',
  },
  '& td': { height: 57 },
  '@container (min-width: 1121px) and (max-width: 1270px)': {
    '& .rank': { width: 84 },
    '& th,& td': { px: 0.5 },
    '& .name .MuiTypography-root': { fontSize: 14 },
  },
  '@container (max-width: 1120px)': {
    '& .difficulty': { display: 'none' },
    '& .compact': { display: 'table-cell' },
    '& .name': { width: 'auto' },
    '& .score,& .solved': { width: '16%' },
    '& .extra': { width: 'max(140px, 17%)' },
    '& .expand': { width: 64, pr: 2 },
  },
  '@container (max-width: 640px)': {
    '& .rank': { width: 61 },
    '& th,& td': { px: 0.5, fontSize: 13 },
    '& th': { fontSize: 11, height: 40 },
    '& .expand': { width: 40, pr: 1 },
    '& .score': { width: 92 },
    '& .solved': { width: 80 },
    '& .extra': { width: 128 },
    '& th:first-of-type,& td:first-of-type:not([colspan])': { pl: 1, pr: 0.75 },
  },
  '@container (max-width: 520px)': {
    '& .wide': { display: 'none' },
    '& .rank': { width: 48 },
    '&[data-long-rank=true] .rank': { width: 61 },
    '& td': { height: 62 },
    '& .metric-sort': { minHeight: 40, fontSize: 12 },
    '& .expand': { width: 36, pr: 0.5 },
    '& .narrow': { display: 'table-cell', width: 88 },
    '& .name .MuiTypography-root': { fontSize: 12.5 },
  },
} as const;

function DifficultyDetails({ row }: { row: ProblemsRatingRow }) {
  const { t, i18n } = useTranslation();
  const { format } = createNumberFormatter({}, i18n.language);
  return (
    <Box
      component="dl"
      sx={{
        m: 0,
        p: 1,
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit,minmax(100px,1fr))',
        textAlign: 'left',
        gap: 1.5,
      }}
    >
      {difficultyOptions.map(({ key, label }) => (
        <Box key={key} sx={{ display: 'grid', gap: 0.5 }}>
          <Box component="dt" color="text.secondary" fontSize={12}>
            {t(label)}
          </Box>
          <Box component="dd" m={0} fontWeight={650} color={difficultyAccent(key)}>
            {row[key] == null ? '—' : format(row[key])}
          </Box>
        </Box>
      ))}
    </Box>
  );
}

const ProblemsRatingDataGrid = ({
  model,
  selected,
}: {
  model: RatingModel;
  selected?: string | null;
}) => {
  const { t, i18n } = useTranslation();
  const { format } = createNumberFormatter({}, i18n.language);
  const { rows, me, query, username, sort, sortBy, pageSize, resize, changePage } = model;
  const { data, error, isLoading, mutate } = query;
  const [expanded, toggle] = useState<string | null>(null);
  const extra = sort.metric !== 'rating' && sort.metric !== 'solved';
  const metricColor =
    sort.metric === 'rating'
      ? 'secondary.main'
      : sort.metric === 'solved'
        ? 'success.main'
        : difficultyAccent(sort.metric);
  const metricLabel = (key: RatingMetric) =>
    t(
      key === 'rating' || key === 'solved'
        ? 'problems.rating.columns.' + key
        : 'problems.difficulty.' + key,
    );
  const arrow = sort.descending ? 'mdi:arrow-down' : 'mdi:arrow-up';
  const header = (key: RatingMetric, className: string, label = metricLabel(key)) => {
    const active = key === sort.metric;
    const difficulty = key !== 'rating' && key !== 'solved';
    return (
      <Box
        component="th"
        key={className + key}
        scope="col"
        className={className}
        aria-sort={active ? (sort.descending ? 'descending' : 'ascending') : undefined}
      >
        <ButtonBase
          className="metric-sort"
          aria-label={metricLabel(key)}
          onClick={() => sortBy(key)}
          sx={{ color: active ? (difficulty ? difficultyAccent(key) : 'primary.main') : 'inherit' }}
        >
          {active ? (
            <IconifyIcon icon={arrow} fontSize={15} sx={{ flexShrink: 0 }} />
          ) : difficulty ? (
            <Box
              aria-hidden
              sx={{
                width: 6,
                height: 6,
                flexShrink: 0,
                bgcolor: difficultyAccent(key),
                borderRadius: '50%',
              }}
            />
          ) : null}
          {label}
        </ButtonBase>
      </Box>
    );
  };
  const pinned = me && !rows.includes(me) ? me : undefined;
  const renderRow = (row: ProblemsRatingRow, isPinned = false) => {
    const name = row.user.username;
    const current = name === username;
    const open = expanded === name;
    const value = (metric: RatingMetric) => (row[metric] != null ? format(row[metric]) : '—');
    const secondary = sort.metric === 'rating' ? 'solved' : 'rating';
    const secondaryLabel = t('problems.rating.columns.' + secondary);
    return (
      <Fragment key={name}>
        <Box
          component="tr"
          data-rating-user={name}
          data-highlight={current || name === selected}
          sx={{ '& td': { borderBottomStyle: isPinned ? 'dashed' : 'solid' } }}
        >
          <td className="rank">
            <RankingPlace rank={row.rowIndex} />
          </td>
          <td className="name">
            <RankingUser username={name} current={current} title={row.user.ratingTitle} />
            {isPinned && (
              <Box color="primary.main" fontSize={11} mt={0.25}>
                {t('problems.ranking.mine')}
              </Box>
            )}
          </td>
          <Box
            component="td"
            className="score wide"
            sx={{ fontWeight: 750, color: 'secondary.main' }}
          >
            {value('rating')}
          </Box>
          <Box
            component="td"
            className="solved wide"
            sx={{ fontWeight: 700, color: 'success.main' }}
          >
            {value('solved')}
          </Box>
          {difficultyOptions.map(({ key }) => (
            <Box
              key={key}
              component="td"
              className="difficulty"
              sx={{
                color:
                  sort.metric === key
                    ? difficultyAccent(key)
                    : row[key]
                      ? 'text.primary'
                      : 'text.disabled',
                fontWeight: sort.metric === key ? 750 : 500,
              }}
            >
              {value(key)}
            </Box>
          ))}
          {extra && (
            <Box component="td" className="compact wide extra" color={metricColor} fontWeight={700}>
              {value(sort.metric)}
            </Box>
          )}
          <Box
            component="td"
            className="narrow"
            sx={{
              fontWeight: 750,
              color: metricColor,
            }}
          >
            {value(sort.metric)}
            <Box
              fontSize={11}
              color="text.secondary"
              fontWeight={500}
              aria-label={secondaryLabel}
              title={secondaryLabel}
            >
              <IconifyIcon
                icon={secondary === 'solved' ? 'mdi:check-circle-outline' : 'mdi:chart-line'}
                sx={{ verticalAlign: 'middle', mr: 0.5 }}
              />
              {value(secondary)}
            </Box>
          </Box>
          <td className="compact expand">
            <IconButton
              size="small"
              aria-label={t('problems.ranking.breakdown', { username: name })}
              aria-expanded={open}
              onClick={() => toggle(open ? null : name)}
            >
              <IconifyIcon icon={open ? 'mdi:chevron-up' : 'mdi:chevron-down'} fontSize={20} />
            </IconButton>
          </td>
        </Box>
        {open && (
          <tr className="expanded-row">
            <Box
              component="td"
              colSpan={4}
              className="narrow"
              sx={{ bgcolor: 'background.elevation1', width: 'auto !important' }}
            >
              <DifficultyDetails row={row} />
            </Box>
            <Box
              component="td"
              className="wide"
              colSpan={extra ? 6 : 5}
              sx={{
                display: 'none',
                bgcolor: 'background.elevation1',
                '@container (max-width: 1120px)': { display: 'table-cell' },
              }}
            >
              <DifficultyDetails row={row} />
            </Box>
          </tr>
        )}
      </Fragment>
    );
  };

  return (
    <>
      <Stack
        direction="row"
        alignItems="center"
        gap={1}
        sx={{
          display: 'none',
          '@container (max-width: 1120px)': { display: 'flex' },
          px: 'var(--kep-content-inset)',
          py: 1,
          minHeight: 48,
          flexWrap: 'wrap',
        }}
      >
        <RankingTotal total={data?.total} />
        <Stack direction="row" alignItems="center" gap={0.5} ml="auto">
          <Select
            size="small"
            variant="standard"
            disableUnderline
            value={sort.metric}
            inputProps={{ 'aria-label': t('problems.ranking.sort') }}
            onChange={(e) => sortBy(e.target.value as RatingMetric)}
            sx={{ fontSize: 13, fontWeight: 650 }}
          >
            {ratingMetrics.map((key) => (
              <MenuItem key={key} value={key}>
                {metricLabel(key)}
              </MenuItem>
            ))}
          </Select>
          <Tooltip title={t(sort.descending ? 'problems.ranking.asc' : 'problems.ranking.desc')}>
            <IconButton
              size="small"
              aria-label={t(sort.descending ? 'problems.ranking.asc' : 'problems.ranking.desc')}
              onClick={() => sortBy(sort.metric)}
            >
              <IconifyIcon icon={arrow} fontSize={18} />
            </IconButton>
          </Tooltip>
        </Stack>
      </Stack>
      {error || isLoading || !data || !rows.length ? (
        <RankingFeedback
          loading={isLoading}
          error={error}
          retry={() => void mutate().catch(() => undefined)}
          empty={t('common.dataGrid.noRows.problemsRating')}
        />
      ) : (
        <>
          <Box
            component="table"
            sx={styles}
            aria-label={t('problems.rating.title')}
            data-long-rank={
              rows.some((row) => row.rowIndex >= 10000) || (me?.rowIndex ?? 0) >= 10000
            }
          >
            <thead>
              <tr>
                <th scope="col" className="rank">
                  {t('problems.rating.columns.rank')}
                </th>
                <th scope="col" className="name">
                  {t('problems.rating.columns.user')}
                </th>
                {header('rating', 'score wide')}
                {header('solved', 'solved wide')}
                {difficultyOptions.map(({ key }) => header(key, 'difficulty'))}
                {extra && header(sort.metric, 'compact wide extra')}
                {header(
                  sort.metric,
                  'narrow',
                  extra ? t('problems.rating.columns.solved') : metricLabel(sort.metric),
                )}
                <th className="compact expand" aria-label={t('problems.ranking.levels')} />
              </tr>
            </thead>
            <tbody>
              {pinned && renderRow(pinned, true)}
              {rows.map((row) => renderRow(row))}
            </tbody>
          </Box>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="center"
            sx={{
              px: 'var(--kep-content-inset)',
              gap: 1,
              '@container (max-width: 590px)': {
                flexDirection: 'column',
                pb: 2,
                gap: 0,
                px: 0,
                '& .MuiPaginationItem-root': { fontSize: 13, minWidth: 32, px: 0.75, mx: 0 },
                '& .MuiPaginationItem-ellipsis': { minWidth: 22 },
              },
            }}
          >
            <RouteListPagination page={data.page} count={data.pagesCount} onChange={changePage} />
            <Select
              variant="standard"
              size="small"
              disableUnderline
              value={pageSize}
              onChange={(e) => resize(Number(e.target.value))}
              inputProps={{ 'aria-label': t('problems.activity.pageSize') }}
              sx={{ fontSize: 13, minWidth: 58 }}
            >
              {[...new Set([10, 20, 50, pageSize])]
                .sort((a, b) => a - b)
                .map((n) => (
                  <MenuItem key={n} value={n}>
                    {n}
                  </MenuItem>
                ))}
            </Select>
          </Stack>
        </>
      )}
    </>
  );
};

export default ProblemsRatingDataGrid;
