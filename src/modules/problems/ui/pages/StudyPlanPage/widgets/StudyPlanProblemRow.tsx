import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Chip, Stack, Typography } from '@mui/material';
import { getStudyPlanProblemPath } from 'app/routes/resources';
import { interactiveContentSx } from 'app/theme/styles/content';
import { getDifficultyColor, getDifficultyLabelKey } from 'modules/problems/config/difficulty';
import type { StudyPlanDayProblem } from 'modules/problems/domain/entities/problem.entity';
import IconifyIcon from 'shared/components/base/IconifyIcon';

const StudyPlanProblemRow = ({
  problem,
  planId,
  upNext,
}: {
  problem: StudyPlanDayProblem;
  planId: number;
  upNext: boolean;
}) => {
  const { t } = useTranslation();
  const solved = problem.userInfo?.hasSolved;
  const attempted = problem.userInfo?.hasAttempted;
  const status = solved
    ? t('problems.statusSolved')
    : attempted
      ? t('problems.studyPlans.attempted')
      : t('problems.studyPlans.notStarted');
  const difficultyKey = getDifficultyLabelKey(problem.difficulty);
  const difficultyLabel = difficultyKey ? t(difficultyKey) : problem.difficultyTitle;
  const rating =
    problem.problemRating == null
      ? undefined
      : t('problems.summaryRating', { value: problem.problemRating });

  return (
    <Box component="li" sx={{ borderTop: 1, borderColor: 'divider' }}>
      <Box
        component={RouterLink}
        to={getStudyPlanProblemPath(planId, problem.id)}
        sx={{
          ...interactiveContentSx,
          ...(upNext && {
            bgcolor: 'color-mix(in srgb, var(--kep-logo-ice) 6%, var(--kep-bg))',
            boxShadow: 'inset 2px 0 var(--kep-logo-ice)',
          }),
          display: 'grid',
          gridTemplateColumns: {
            xs: '20px minmax(0, 1fr) 18px',
            sm: '22px minmax(0, 1fr) auto 18px',
          },
          gridTemplateAreas: {
            xs: '"status name arrow" ". meta meta"',
            sm: '"status name meta arrow"',
          },
          alignItems: 'center',
          columnGap: { xs: 1, sm: 1.5 },
          rowGap: 0.5,
          px: { xs: 1, sm: 1.5 },
          py: { xs: 1.5, sm: 1.75 },
          color: 'text.primary',
          textDecoration: 'none',
          '&:focus-visible': {
            outline: '2px solid',
            outlineColor: 'primary.main',
            outlineOffset: -2,
          },
          '&:hover .problem-name, &:focus-visible .problem-name': { color: 'primary.main' },
        }}
      >
        <Box
          component="span"
          role="img"
          aria-label={status}
          title={status}
          sx={{
            gridArea: 'status',
            display: 'inline-flex',
            color: solved ? 'success.main' : attempted ? 'warning.main' : 'text.disabled',
          }}
        >
          <IconifyIcon
            icon={
              solved
                ? 'mdi:check-circle-outline'
                : attempted
                  ? 'mdi:progress-clock'
                  : 'mdi:circle-outline'
            }
            aria-hidden
            sx={{ fontSize: solved || attempted ? 20 : 15 }}
          />
        </Box>
        <Box sx={{ gridArea: 'name', minWidth: 0 }}>
          {upNext && (
            <Typography
              component="span"
              variant="label"
              sx={{ display: 'block', color: 'primary.main', fontSize: 10, mb: 0.3 }}
            >
              {t('problems.studyPlans.upNext')}
            </Typography>
          )}
          <Typography
            component="span"
            variant="caption"
            sx={{
              mr: 1,
              color: 'text.secondary',
              fontFamily: 'var(--kep-code-font)',
              whiteSpace: 'nowrap',
            }}
          >
            #{problem.id}{' '}
          </Typography>
          <Typography
            className="problem-name"
            component="span"
            variant="body1"
            sx={{ fontWeight: 550, overflowWrap: 'anywhere' }}
          >
            {problem.title}
          </Typography>
          {problem.tags.length > 0 && (
            <Typography
              component="p"
              variant="caption"
              color="text.secondary"
              sx={{ mt: 0.5, mb: 0, overflowWrap: 'anywhere', lineHeight: 1.5 }}
            >
              {problem.tags.map((tag) => tag.name).join(' · ')}
            </Typography>
          )}
        </Box>
        <Stack
          direction="row"
          alignItems="center"
          gap={1.25}
          flexWrap="wrap"
          sx={{ gridArea: 'meta', color: 'text.secondary' }}
        >
          {difficultyLabel && (
            <Chip
              component="span"
              variant="status"
              size="small"
              color={getDifficultyColor(problem.difficulty)}
              label={difficultyLabel}
            />
          )}
          {rating && (
            <Typography variant="caption" sx={{ fontVariantNumeric: 'tabular-nums' }}>
              {rating}
            </Typography>
          )}
        </Stack>
        <IconifyIcon
          icon="mdi:arrow-right"
          aria-hidden
          sx={{ gridArea: 'arrow', color: 'primary.main', fontSize: 17 }}
        />
      </Box>
    </Box>
  );
};

export default StudyPlanProblemRow;
