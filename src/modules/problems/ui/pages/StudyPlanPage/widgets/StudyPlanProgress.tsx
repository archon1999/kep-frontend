import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, LinearProgress, Stack, Typography } from '@mui/material';
import { getStudyPlanProblemPath } from 'app/routes/resources';
import { difficultyOptions, getDifficultyColor } from 'modules/problems/config/difficulty';
import type {
  DifficultyBreakdown,
  StudyPlanDayProblem,
  StudyPlanDetail,
} from 'modules/problems/domain/entities/problem.entity';
import IconifyIcon from 'shared/components/base/IconifyIcon';

const StudyPlanProgress = ({
  plan,
  nextProblem,
}: {
  plan: StudyPlanDetail;
  nextProblem?: StudyPlanDayProblem;
}) => {
  const { t } = useTranslation();
  const total = plan.problemsCount ?? plan.days.reduce((n, day) => n + day.problems.length, 0);
  const solved = plan.solvedCount ?? plan.statistics?.totalSolved ?? 0;
  const percent = total ? Math.min(100, Math.round((100 * solved) / total)) : 0;
  const started =
    solved > 0 || plan.days.some((day) => day.problems.some((p) => p.userInfo?.hasAttempted));
  const breakdown = difficultyOptions
    .map(({ key, label, value }) => {
      const totalKey = `all${key[0].toUpperCase()}${key.slice(1)}` as keyof DifficultyBreakdown;
      return {
        key,
        label,
        color: getDifficultyColor(value),
        count: plan.statistics?.[key] ?? 0,
        total: plan.statistics?.[totalKey] ?? 0,
      };
    })
    .filter((row) => row.total > 0);

  return (
    <Stack gap={1.1}>
      <Stack direction="row" justifyContent="space-between" alignItems="baseline" gap={1}>
        <Typography component="h2" variant="subtitle2">
          {t('problems.studyPlans.progressTitle')}
        </Typography>
        <Typography
          component="span"
          sx={{
            color: 'primary.main',
            fontWeight: 650,
            fontSize: 23,
            lineHeight: 1,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {percent}%
        </Typography>
      </Stack>
      <LinearProgress
        aria-label={t('problems.studyPlans.progressTitle')}
        variant="determinate"
        value={percent}
        sx={{
          height: 5,
          borderRadius: 0,
          bgcolor: 'divider',
          '& .MuiLinearProgress-bar': {
            borderRadius: 0,
            background: 'linear-gradient(100deg, var(--kep-logo-sand), var(--kep-logo-ice))',
          },
        }}
      />
      <Typography variant="caption" color="text.secondary">
        {t('problems.studyPlans.progressSubtitle', { total, solved })}
      </Typography>
      {breakdown.length > 0 && (
        <Box component="details" sx={{ '&[open] summary svg': { transform: 'rotate(180deg)' } }}>
          <Box
            component="summary"
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
              minHeight: 28,
              width: 'fit-content',
              color: 'text.secondary',
              cursor: 'pointer',
              typography: 'caption',
              '&::-webkit-details-marker': { display: 'none' },
              '&:hover, &:focus-visible': { color: 'primary.main' },
            }}
          >
            {t('problems.studyPlans.byDifficulty')}
            <IconifyIcon icon="mdi:chevron-down" aria-hidden sx={{ fontSize: 16 }} />
          </Box>
          <Stack component="ul" gap={1} sx={{ listStyle: 'none', p: 0, mt: 0.75, mb: 1 }}>
            {breakdown.map((row) => (
              <Box component="li" key={row.key}>
                <Stack direction="row" justifyContent="space-between" mb={0.4}>
                  <Typography variant="caption">{t(row.label)}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {row.count} / {row.total}
                  </Typography>
                </Stack>
                <LinearProgress
                  aria-label={t(row.label)}
                  variant="determinate"
                  color={row.color}
                  value={Math.min(100, (100 * row.count) / row.total)}
                  sx={{ height: 3, bgcolor: 'divider', borderRadius: 0 }}
                />
              </Box>
            ))}
          </Stack>
        </Box>
      )}
      {nextProblem ? (
        <Button
          component={RouterLink}
          to={getStudyPlanProblemPath(plan.id, nextProblem.id)}
          variant="contained"
          endIcon={<IconifyIcon icon="mdi:arrow-right" />}
          sx={{ alignSelf: 'flex-start' }}
        >
          {t(started ? 'problems.studyPlans.resumePlan' : 'problems.studyPlans.startPlan')}
        </Button>
      ) : total > 0 && solved >= total ? (
        <Stack direction="row" alignItems="center" gap={0.75} sx={{ color: 'success.main' }}>
          <IconifyIcon icon="mdi:check-circle-outline" aria-hidden />
          <Typography variant="subtitle2">{t('problems.studyPlans.finishedPlan')}</Typography>
        </Stack>
      ) : null}
    </Stack>
  );
};

export default StudyPlanProgress;
