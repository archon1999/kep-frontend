import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Divider, LinearProgress, Stack, Typography } from '@mui/material';
import type { StudyPlanListItem } from 'modules/problems/domain/entities/problem.entity';

const Metric = ({ label, children }: { label: string; children: ReactNode }) => (
  <Box component="dl" sx={{ m: 0, display: 'grid', alignContent: 'center', gap: 0.25 }}>
    <Typography component="dt" variant="caption" color="text.secondary" sx={{ gridRow: 2 }}>
      {label}
    </Typography>
    <Typography
      component="dd"
      variant="metric"
      sx={{
        m: 0,
        display: 'flex',
        alignItems: 'baseline',
        gap: 0.5,
        fontSize: 22,
        lineHeight: 1.1,
      }}
    >
      {children}
    </Typography>
  </Box>
);

const StudyPlanCardMetrics = ({ plan }: { plan: StudyPlanListItem }) => {
  const { t } = useTranslation();
  const { daysCount, problemsCount, solvedCount, progressPercent, isPurchased } = plan;
  const hasSolved =
    isPurchased && solvedCount != null && problemsCount != null && problemsCount > 0;
  const percent = Math.max(
    0,
    Math.min(
      100,
      Math.round(hasSolved ? (solvedCount / problemsCount) * 100 : (progressPercent ?? 0)),
    ),
  );
  const fraction = hasSolved
    ? t('problems.studyPlans.solvedFraction', { solved: solvedCount, total: problemsCount })
    : undefined;

  return (
    <Stack
      direction="row"
      alignItems="stretch"
      divider={<Divider aria-hidden component="div" orientation="vertical" flexItem />}
      sx={{ m: 0, flexWrap: 'wrap', columnGap: { xs: 1.25, sm: 1.75 }, rowGap: 1, minWidth: 0 }}
    >
      {daysCount != null && (
        <Metric label={t('problems.sidebar.days', { count: daysCount })}>{daysCount}</Metric>
      )}
      {hasSolved ? (
        <Metric label={t('problems.sidebar.solved')}>
          <Box component="span" sx={{ color: 'primary.main' }}>
            {solvedCount}
          </Box>
          <Box component="span" sx={{ fontSize: 15, color: 'text.secondary' }}>
            / {problemsCount}
          </Box>
          <LinearProgress
            variant="determinate"
            value={percent}
            aria-label={t('problems.studyPlans.progressTitle')}
            aria-valuetext={fraction}
            sx={{ alignSelf: 'center', height: 3, width: 28, ml: 0.5, bgcolor: 'divider' }}
          />
        </Metric>
      ) : (
        problemsCount != null && (
          <Metric label={t('problems.sidebar.problems', { count: problemsCount })}>
            {problemsCount}
          </Metric>
        )
      )}
      {isPurchased && !hasSolved && (
        <Typography
          component="div"
          variant="caption"
          color="text.secondary"
          sx={{ alignSelf: 'center' }}
        >
          {t('problems.studyPlans.purchased')}
          {percent > 0 && ` · ${percent}%`}
        </Typography>
      )}
    </Stack>
  );
};

export default StudyPlanCardMetrics;
