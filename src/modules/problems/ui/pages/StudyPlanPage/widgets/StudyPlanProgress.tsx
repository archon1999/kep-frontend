import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, CircularProgress, LinearProgress, Stack, Typography } from '@mui/material';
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
  const [expanded, setExpanded] = useState(false);
  const breakdownId = useId();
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
    <Stack gap={1.25}>
      <Stack direction="row" alignItems="center" gap={1.5}>
        <Box
          sx={{
            position: 'relative',
            width: 56,
            height: 56,
            flexShrink: 0,
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <CircularProgress
            variant="determinate"
            value={100}
            aria-hidden
            size={56}
            thickness={3}
            sx={{ position: 'absolute', inset: 0, color: 'divider' }}
          />
          <CircularProgress
            variant="determinate"
            value={percent}
            aria-label={t('problems.studyPlans.progressTitle')}
            size={56}
            thickness={3}
            sx={{ position: 'absolute', inset: 0, color: 'primary.main' }}
          />
          <Typography
            component="span"
            variant="metric"
            sx={{ fontSize: 18, lineHeight: 1, color: 'primary.main' }}
          >
            {percent}%
          </Typography>
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography component="h2" variant="label">
            {t('problems.studyPlans.progressTitle')}
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={0.25}>
            {t('problems.studyPlans.progressSubtitle', { total, solved })}
          </Typography>
        </Box>
      </Stack>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        gap={0.75}
        flexWrap="wrap"
      >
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

        {breakdown.length > 0 && (
          <Button
            size="small"
            variant="text"
            aria-expanded={expanded}
            aria-controls={breakdownId}
            onClick={() => setExpanded(!expanded)}
            endIcon={
              <IconifyIcon icon={expanded ? 'mdi:chevron-up' : 'mdi:chevron-down'} aria-hidden />
            }
            sx={{ color: 'text.secondary', px: 0.5, minHeight: 36 }}
          >
            {t('problems.studyPlans.byDifficulty')}
          </Button>
        )}
      </Stack>
      {breakdown.length > 0 && (
        <Box
          id={breakdownId}
          hidden={!expanded}
          sx={{ borderTop: 1, borderColor: 'divider', pt: 1 }}
        >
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
    </Stack>
  );
};

export default StudyPlanProgress;
