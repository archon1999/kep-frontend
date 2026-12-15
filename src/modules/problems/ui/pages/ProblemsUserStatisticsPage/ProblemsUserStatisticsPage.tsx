import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import { Alert, Box, Button, Stack, Typography } from '@mui/material';
import { getResourceById, resources } from 'app/routes/resources';
import { useProblemsUserStatisticsPage } from 'modules/problems/application/hooks/useProblemsUserStatisticsPage';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import FramedPage from 'shared/components/sections/common/FramedPage';
import PageHeader from 'shared/components/sections/common/PageHeader';
import StatisticsSection from 'shared/components/statistics/StatisticsSection';
import StatisticsFacts from './ProblemsUserStatisticsPageFactsCard';
import StatisticsOverview from './ProblemsUserStatisticsPageOverviewCard';
import ActivityCalendar from './components/ActivityCalendar';
import { AttemptDistribution, RecentActivity, SolveTimes } from './components/ActivityCharts';
import DifficultyProgress from './components/DifficultyProgress';
import { Languages, Tags } from './components/ProblemsStatisticsPanels';
import ProblemsStatisticsSkeleton from './components/ProblemsStatisticsSkeleton';

const pair = {
  display: 'grid',
  gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'repeat(2,minmax(0,1fr))' },
};

const ProblemsUserStatisticsPage = () => {
  const { t } = useTranslation();
  const model = useProblemsUserStatisticsPage();
  const { username, statistics, isLoading, error, retry } = model;
  const hasSolves =
    statistics &&
    Boolean(
      statistics.byDifficulty.totalSolved ||
      statistics.facts.firstAccepted ||
      statistics.byLang.length ||
      statistics.byWeekday.some((entry) => entry.solved > 0),
    );
  const lastProblem = statistics?.facts.lastAttempt?.problemId;

  return (
    <FramedPage>
      <PageHeader
        title={t('problems.statisticsPage.title')}
        backTo={resources.Problems}
        actionComponent={
          username ? (
            <Button
              variant="outlined"
              size="small"
              component={RouterLink}
              startIcon={<IconifyIcon icon="mdi:history" />}
              to={resources.Attempts + '?username=' + encodeURIComponent(username)}
            >
              {t('problems.statisticsPage.viewAttempts')}
            </Button>
          ) : undefined
        }
      />
      {isLoading && !statistics && <ProblemsStatisticsSkeleton />}
      {error && (
        <Alert
          severity="error"
          sx={{ m: 'var(--kep-content-inset)' }}
          action={<Button onClick={() => void retry()}>{t('common.statistics.retry')}</Button>}
        >
          {t('common.statistics.error')}
        </Alert>
      )}
      {!isLoading && !error && !statistics && (
        <StatisticsSection>{t('problems.statisticsPage.noData')}</StatisticsSection>
      )}
      {statistics &&
        (hasSolves ? (
          <>
            <StatisticsOverview statistics={statistics} />
            <ActivityCalendar model={model} />
            <Box sx={pair}>
              <RecentActivity model={model} />
              <DifficultyProgress data={statistics.byDifficulty} />
              <Languages statistics={statistics} />
              <Tags statistics={statistics} />
              <SolveTimes statistics={statistics} />
              <AttemptDistribution statistics={statistics} />
            </Box>
            <StatisticsFacts facts={statistics.facts} />
          </>
        ) : (
          <>
            <StatisticsSection sx={{ height: 'auto', textAlign: 'center', py: { xs: 5, sm: 8 } }}>
              <IconifyIcon icon="mdi:chart-timeline-variant" color="primary.main" fontSize={42} />
              <Typography variant="h5" component="h2" mt={2}>
                {t('problems.statisticsPage.start.title')}
              </Typography>
              <Typography variant="body2" color="text.secondary" mt={1}>
                {t('problems.statisticsPage.start.body')}
              </Typography>
              <Stack direction="row" gap={1.5} mt={3} justifyContent="center" flexWrap="wrap">
                <Button
                  variant="contained"
                  component={RouterLink}
                  to={resources.Problems + '?difficulty=1'}
                >
                  {t('problems.statisticsPage.start.action')}
                </Button>
                {lastProblem && (
                  <Button
                    variant="outlined"
                    component={RouterLink}
                    to={getResourceById(resources.Problem, lastProblem)}
                  >
                    {t('problems.statisticsPage.start.continue')} · #{lastProblem}
                  </Button>
                )}
              </Stack>
            </StatisticsSection>
            <StatisticsFacts facts={statistics.facts} />
          </>
        ))}
    </FramedPage>
  );
};

export default ProblemsUserStatisticsPage;
