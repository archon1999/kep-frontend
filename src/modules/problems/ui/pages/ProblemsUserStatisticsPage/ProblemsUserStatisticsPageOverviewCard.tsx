import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Link } from '@mui/material';
import { resources } from 'app/routes/resources';
import { getRankColor } from 'app/theme/colors/medals';
import type { ProblemsUserStatistics } from 'modules/problems/domain/entities/problem.entity';
import { rankPage } from 'modules/problems/domain/utils/problem-rating';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import KepIcon from 'shared/components/base/KepIcon';
import StatisticsMetric from 'shared/components/statistics/StatisticsMetric';
import { formatDecimal, formatInteger } from 'shared/lib/numberFormat';

export default function StatisticsOverview({ statistics }: { statistics: ProblemsUserStatistics }) {
  const { t, i18n } = useTranslation();
  const { byDifficulty, general, facts, numberOfAttempts } = statistics;
  const { totalSolved, totalProblems } = byDifficulty;
  const rank = Number(general.rank);
  const firstTry =
    numberOfAttempts.chartSeries.find((item) => item.attemptsCount === 1)?.value ??
    facts.solvedWithSingleAttemptPercentage ??
    0;
  const number = (value: number) => formatInteger(value, i18n.language);
  const percent = (value: number) => formatDecimal(value, 1, i18n.language);
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' },
        '& dt': { textTransform: 'none', fontSize: { xs: 12, sm: 13 } },
        '& dt + [aria-hidden]': { display: { xs: 'none', sm: 'flex' } },
        '& section': { p: { xs: 1.75, sm: 2.5 }, minHeight: { xs: 106, sm: 120 } },
        '& dd:first-of-type': { fontSize: { xs: 23, sm: 28, md: 30 } },
        '& dd': { fontVariantNumeric: 'tabular-nums' },
      }}
    >
      <StatisticsMetric
        label={t('problems.statisticsPage.cards.solved')}
        value={number(totalSolved)}
        icon={<KepIcon name="solved" fontSize={20} />}
        valueColor="success.main"
        subtitle={
          totalProblems > 0 && (
            <>
              <Box component="span" color="success.main">
                {percent((totalSolved / totalProblems) * 100)}%
              </Box>{' '}
              {t('problems.statisticsPage.cards.outOf', { total: number(totalProblems) })}
            </>
          )
        }
      />
      <StatisticsMetric
        label={t('problems.statisticsPage.cards.rating')}
        value={number(general.rating)}
        icon={<KepIcon name="rating" fontSize={20} />}
        subtitle={
          <Link
            component={RouterLink}
            to={resources.ProblemsRating + (rank > 0 ? '?page=' + rankPage(rank, 10) : '')}
            underline="hover"
            sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}
          >
            {t('problems.statisticsPage.cards.leaderboard')}{' '}
            <IconifyIcon icon="mdi:arrow-top-right" />
          </Link>
        }
      />
      <StatisticsMetric
        label={t('problems.statisticsPage.cards.rank')}
        value={rank > 0 ? '#' + number(rank) : '—'}
        icon={<KepIcon name="users" fontSize={20} />}
        valueColor={getRankColor(rank, 'text.primary')}
        subtitle={
          general.usersCount > 0 &&
          t('problems.statisticsPage.cards.ofUsers', {
            total: number(general.usersCount),
            count: general.usersCount,
          })
        }
      />
      <StatisticsMetric
        label={t('problems.statisticsPage.cards.singleAttempt')}
        value={number(facts.solvedWithSingleAttempt ?? 0)}
        icon={<KepIcon name="attempt" fontSize={20} />}
        subtitle={t('problems.statisticsPage.cards.ofSolved', { value: percent(firstTry) })}
      />
    </Box>
  );
}
