import { useTranslation } from 'react-i18next';
import { Box, Button, Skeleton, Stack, Typography } from '@mui/material';
import { resources } from 'app/routes/resources';
import { useProblemsRatingHistoryPage } from 'modules/problems/application/hooks/useProblemsRatingHistoryPage';
import {
  type RatingPeriod,
  closedRatingPeriod,
  ratingPeriods,
} from 'modules/problems/domain/utils/problem-rating';
import {
  RankingFeedback,
  RankingHead,
  RankingPeriods,
  RankingToolbar,
  RankingUser,
  RankingValue,
  rankingRow,
} from 'modules/problems/ui/shared/components/ProblemRanking';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import { RouteListPagination } from 'shared/components/sections/common/FramedListPage';
import FramedPage from 'shared/components/sections/common/FramedPage';
import PageHeader from 'shared/components/sections/common/PageHeader';
import { formatDateTime, formatDateTimePattern } from 'shared/lib/dateTime';
import { formatInteger } from 'shared/lib/numberFormat';

function formatPeriod(boundary: string, period: RatingPeriod) {
  const dates = closedRatingPeriod(boundary, period);
  if (!dates) return '—';
  // Pass a calendar date to the site's locale formatter without a browser timezone shift.
  const start = dates.start.toISOString().slice(0, 10);
  const end = dates.end.toISOString().slice(0, 10);
  if (period === 'month') return formatDateTime(start, 'monthYear');
  const last = formatDateTimePattern(end, 'D MMM YYYY');
  if (period === 'today') return last;
  if (start.slice(0, 7) === end.slice(0, 7)) return dates.start.getUTCDate() + '–' + last;
  const first = formatDateTimePattern(
    start,
    start.slice(0, 4) === end.slice(0, 4) ? 'D MMM' : 'D MMM YYYY',
  );
  return first + ' – ' + last;
}

type HistoryModel = ReturnType<typeof useProblemsRatingHistoryPage>;

function PeriodRecord({ model }: { model: HistoryModel }) {
  const { t, i18n } = useTranslation();
  const { record, period } = model;
  const best = record.data?.data[0];
  if (record.error)
    return (
      <Stack
        role="alert"
        direction="row"
        alignItems="center"
        justifyContent="center"
        gap={1}
        py={1.5}
      >
        <Typography fontSize={14}>{t('problems.ranking.recordError')}</Typography>
        <Button onClick={() => void record.mutate().catch(() => undefined)}>
          {t('common.retry')}
        </Button>
      </Stack>
    );
  if (record.isLoading)
    return (
      <Skeleton variant="rounded" height={86} sx={{ mx: 'var(--kep-content-inset)', my: 2 }} />
    );
  if (!best) return null;
  return (
    <Stack
      direction="row"
      alignItems="center"
      gap={{ xs: 1.25, sm: 2 }}
      sx={{
        mx: 'var(--kep-content-inset)',
        my: 2,
        p: { xs: 1.5, sm: 2.25 },
        borderRadius: 2.5,
        border: 1,
        borderColor: 'divider',
        background:
          'linear-gradient(100deg, color-mix(in srgb, var(--kep-gold) 10%, transparent), transparent 76%)',
      }}
    >
      <IconifyIcon
        icon="mdi:trophy-outline"
        color="var(--kep-gold)"
        sx={{ fontSize: { xs: 28, sm: 36 }, flexShrink: 0 }}
      />
      <Box minWidth={0}>
        <Typography color="text.secondary" fontSize={13} fontWeight={600} mb={0.4}>
          {t('problems.ranking.record.' + period)}
        </Typography>
        <Stack direction="row" alignItems="center" flexWrap="wrap" gap={{ xs: 0.5, sm: 1.5 }}>
          <RankingUser
            username={best.username}
            title={best.contestsRatingTitle}
            current={model.username === best.username}
          />
          <Typography color="text.secondary" fontSize={13}>
            {formatPeriod(best.date, period)}
          </Typography>
        </Stack>
      </Box>
      <Box ml="auto" textAlign="right">
        <Typography
          color="var(--kep-gold)"
          fontSize={{ xs: 24, sm: 30 }}
          lineHeight={1.15}
          fontWeight={750}
        >
          {best.result == null ? '—' : formatInteger(best.result, i18n.language)}
        </Typography>
        <Typography fontSize={12} color="text.secondary">
          {t('problems.rating.columns.solved')}
        </Typography>
      </Box>
    </Stack>
  );
}

const columns = 'clamp(140px,24%,260px) minmax(0,1fr) clamp(132px,32%,350px)';
function Winners({ model }: { model: HistoryModel }) {
  const { history, record, period, pageKey, changePage, username } = model;
  const { t } = useTranslation();
  const { data, isLoading, error, mutate } = history;
  if (error || isLoading || !data?.data.length)
    return (
      <RankingFeedback
        loading={isLoading}
        error={error}
        retry={() => void mutate().catch(() => undefined)}
        empty={t('problems.ratingHistory.empty')}
      />
    );
  const best = record.error ? undefined : record.data?.data[0]?.result;
  return (
    <>
      <Box sx={{ '@container (max-width: 610px)': { display: 'none' } }}>
        <RankingHead columns={columns}>
          <span>{t('problems.ranking.period')}</span>
          <span>{t('problems.ranking.winner')}</span>
          <Box textAlign="right">{t('problems.rating.columns.solved')}</Box>
        </RankingHead>
      </Box>
      {data.data.map((row) => (
        <Box
          key={row.date + '-' + row.username}
          component="article"
          data-current={username === row.username}
          sx={{
            ...rankingRow,
            gridTemplateColumns: columns,
            gridTemplateAreas: '"dates user result"',
            '@container (max-width: 610px)': {
              gridTemplateColumns: 'minmax(0,1fr) auto',
              gridTemplateAreas: '"user result" "dates result"',
              rowGap: 0.4,
              py: 1.5,
            },
          }}
        >
          <Box gridArea="dates" color="text.secondary" fontSize={{ xs: 12, sm: 14 }}>
            {formatPeriod(row.date, period)}
          </Box>
          <Box gridArea="user" minWidth={0}>
            <RankingUser
              username={row.username}
              title={row.contestsRatingTitle}
              current={username === row.username}
            />
          </Box>
          <Box gridArea="result">
            <RankingValue value={row.result} max={best} />
          </Box>
        </Box>
      ))}
      <RouteListPagination
        page={data.page}
        pageKey={pageKey}
        count={data.pagesCount}
        onChange={changePage}
      />
    </>
  );
}

const ProblemsRatingHistoryPage = () => {
  const model = useProblemsRatingHistoryPage();
  const { period, changePeriod, byResult, changeSort } = model;
  const { t } = useTranslation();
  return (
    <FramedPage>
      <PageHeader
        title={t('problems.ratingHistory.title')}
        backTo={resources.ProblemsRating}
        backLabel={t('problems.ratingHistory.backToRating')}
      />
      <Box data-list-start sx={{ containerType: 'inline-size', minWidth: 0 }}>
        <RankingToolbar>
          <RankingPeriods history options={ratingPeriods} value={period} onChange={changePeriod} />
          <Stack direction="row" alignItems="center" gap={0.5} justifyContent="space-between">
            <Box color="text.secondary" fontSize={13}>
              <Box component="span" sx={{ '@container (max-width: 420px)': { display: 'none' } }}>
                {t('problems.ranking.utc')}
              </Box>
              <Box
                component="abbr"
                title={t('problems.ranking.utc')}
                sx={{
                  display: 'none',
                  '@container (max-width: 420px)': { display: 'inline' },
                  textDecoration: 'none',
                }}
              >
                UTC
              </Box>
            </Box>
            <Stack direction="row" role="group" gap={0.25} aria-label={t('problems.ranking.sort')}>
              {[false, true].map((best) => (
                <Button
                  key={String(best)}
                  size="small"
                  aria-pressed={byResult === best}
                  variant={byResult === best ? 'soft' : 'text'}
                  color={byResult === best ? 'primary' : 'inherit'}
                  onClick={() => changeSort(best)}
                  sx={{
                    px: 1.25,
                    fontWeight: 600,
                    fontSize: 13,
                    borderRadius: 2,
                    textTransform: 'none',
                  }}
                >
                  {t(best ? 'problems.ranking.best' : 'problems.ranking.latest')}
                </Button>
              ))}
            </Stack>
          </Stack>
        </RankingToolbar>
        <PeriodRecord model={model} />
        <Winners model={model} />
      </Box>
    </FramedPage>
  );
};

export default ProblemsRatingHistoryPage;
