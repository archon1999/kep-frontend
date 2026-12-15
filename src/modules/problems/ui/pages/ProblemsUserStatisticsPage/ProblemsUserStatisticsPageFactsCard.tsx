import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Link, Typography } from '@mui/material';
import { getResourceById, resources } from 'app/routes/resources';
import type { ProblemsStatisticsFacts } from 'modules/problems/domain/entities/problem.entity';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import StatisticsSection from 'shared/components/statistics/StatisticsSection';
import { formatDateTime } from 'shared/lib/dateTime';

const factsList = [
  ['firstAttempt', 'firstAttempt', 'mdi:flag-outline'],
  ['firstAccepted', 'firstAccepted', 'mdi:check-circle-outline'],
  ['mostAttemptedProblem', 'mostAttempted', 'mdi:repeat'],
  ['lastAttempt', 'lastAttempt', 'mdi:history'],
  ['lastAccepted', 'lastAccepted', 'mdi:check-all'],
  ['mostAttemptedForSolveProblem', 'mostAttemptedForSolve', 'mdi:target'],
] as const;

export default function StatisticsFacts({ facts }: { facts: ProblemsStatisticsFacts }) {
  const { t } = useTranslation();
  const entries = factsList.filter(([key]) => {
    const fact = facts[key];
    if (!fact?.problemId) return false;
    if (key === 'mostAttemptedForSolveProblem' && !fact.attemptsCount) return false;
    if (key === 'lastAttempt' && fact.datetime === facts.firstAttempt?.datetime) return false;
    if (key === 'lastAccepted' && fact.datetime === facts.firstAccepted?.datetime) return false;
    return true;
  });
  const singleProblem = new Set(entries.map(([key]) => facts[key]?.problemId)).size === 1;
  if (!entries.length) return null;
  const milestone = facts.firstAccepted ? 'firstAccepted' : 'firstAttempt';
  const highlights = singleProblem
    ? [entries.find(([key]) => key === milestone) ?? entries[0]]
    : entries;
  return (
    <StatisticsSection title={t('problems.statisticsPage.facts.title')} sx={{ height: 'auto' }}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2,minmax(0,1fr))',
            lg: 'repeat(3,minmax(0,1fr))',
          },
          gap: 2.5,
        }}
      >
        {highlights.map(([key, title, icon]) => {
          const item = facts[key]!;
          return (
            <Box key={key} sx={{ minWidth: 0 }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.75,
                  color: 'text.secondary',
                  fontSize: 13,
                  mb: 0.5,
                }}
              >
                <IconifyIcon icon={icon} fontSize={17} />
                {t('problems.statisticsPage.facts.' + title)}
              </Box>
              <Link
                component={RouterLink}
                to={getResourceById(resources.Problem, item.problemId!)}
                underline="hover"
                sx={{ display: 'block', overflowWrap: 'anywhere', fontSize: 15, fontWeight: 650 }}
              >
                {item.problemId}. {item.problemTitle}
              </Link>
              <Typography variant="caption" color="text.secondary">
                {item.datetime
                  ? formatDateTime(item.datetime, 'compactDateTimeNoComma')
                  : t('problems.statisticsPage.attemptsCount', { count: item.attemptsCount })}
                {singleProblem && item.datetime && facts.mostAttemptedProblem?.attemptsCount
                  ? ' · ' +
                    t('problems.statisticsPage.attemptsCount', {
                      count: facts.mostAttemptedProblem.attemptsCount,
                    })
                  : null}
              </Typography>
            </Box>
          );
        })}
      </Box>
    </StatisticsSection>
  );
}
