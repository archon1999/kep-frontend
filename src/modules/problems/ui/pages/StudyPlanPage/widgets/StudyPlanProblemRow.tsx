import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Stack, Typography } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { getStudyPlanProblemPath } from 'app/routes/resources';
import { interactiveContentSx } from 'app/theme/styles/content';
import { getDifficultyLabelKey } from 'modules/problems/config/difficulty';
import type { StudyPlanDayProblem } from 'modules/problems/domain/entities/problem.entity';

type Props = {
  problem: StudyPlanDayProblem;
  planId: number;
  upNext: boolean;
  showTopics: boolean;
  topicsId: string;
};

const StudyPlanProblemRow = ({ problem, planId, upNext, showTopics, topicsId }: Props) => {
  const { t } = useTranslation();
  const solved = problem.userInfo?.hasSolved;
  const attempted = problem.userInfo?.hasAttempted;
  const status = solved
    ? t('problems.statusSolved')
    : attempted
      ? t('problems.studyPlans.attempted')
      : t('problems.studyPlans.notStarted');
  const difficultyKey = getDifficultyLabelKey(problem.difficulty);
  const difficulty = difficultyKey ? t(difficultyKey) : problem.difficultyTitle;
  const rating =
    problem.problemRating == null
      ? undefined
      : t('problems.summaryRating', { value: problem.problemRating });
  const metadata = [difficulty, rating].filter(Boolean).join(' · ');

  return (
    <Box component="li" sx={{ borderTop: 1, borderColor: 'divider' }}>
      <Box
        component={RouterLink}
        to={getStudyPlanProblemPath(planId, problem.id)}
        sx={{
          ...interactiveContentSx,
          display: 'grid',
          alignItems: 'baseline',
          gridTemplateColumns: '16px minmax(0, 1fr) auto',
          gridTemplateAreas: {
            xs: '"status title title" ". meta action"',
            sm: '"status title action" ". meta action"',
          },
          columnGap: { xs: 1, sm: 1.5 },
          rowGap: 0.4,
          py: { xs: 1.35, sm: 1.65 },
          px: 0.75,
          minHeight: 48,
          boxSizing: 'border-box',
          color: 'text.primary',
          textDecoration: 'none',
          '&:hover .problem-name, &:focus-visible .problem-name': {
            textDecoration: 'underline',
            textUnderlineOffset: '0.18em',
          },
          '&:focus-visible': {
            outline: '2px solid',
            outlineColor: 'primary.main',
            outlineOffset: -2,
          },
        }}
      >
        <Box
          component="span"
          role="img"
          aria-label={status}
          title={status}
          sx={{
            gridArea: 'status',
            alignSelf: 'start',
            mt: '0.32em',
            display: 'inline-grid',
            placeItems: 'center',
            width: 14,
            height: 14,
            boxSizing: 'border-box',
            border: '1px solid',
            borderRadius: '50%',
            color: solved ? 'success.main' : attempted ? 'warning.main' : 'text.disabled',
            fontFamily: 'system-ui, sans-serif',
            fontSize: 10,
            fontWeight: 700,
            lineHeight: 1,
          }}
        >
          <span aria-hidden="true">{solved ? '✓' : attempted ? '•' : null}</span>
        </Box>
        <Stack
          component="span"
          direction="row"
          gap={0.8}
          flexWrap="wrap"
          alignItems="baseline"
          sx={{ gridArea: 'title', minWidth: 0 }}
        >
          <Typography
            component="span"
            className="problem-name"
            variant="body1"
            sx={{ fontWeight: 550, overflowWrap: 'anywhere' }}
          >
            {problem.title}
          </Typography>
          <Typography
            component="span"
            variant="caption"
            color="text.secondary"
            sx={{ fontFamily: 'var(--kep-code-font)', whiteSpace: 'nowrap' }}
          >
            #{problem.id}
          </Typography>
        </Stack>
        {metadata && (
          <Typography
            component="span"
            variant="caption"
            color="text.secondary"
            sx={{ gridArea: 'meta', overflowWrap: 'anywhere' }}
          >
            {metadata}
          </Typography>
        )}
        {upNext && (
          <Typography
            component="span"
            variant="body2"
            sx={{
              gridArea: 'action',
              alignSelf: 'center',
              color: 'primary.main',
              whiteSpace: 'nowrap',
              fontWeight: 550,
            }}
          >
            <Box component="span" sx={visuallyHidden}>
              {t('problems.studyPlans.upNext')}.{' '}
            </Box>
            {t('problems.studyPlans.solve')} <span aria-hidden="true">→</span>
          </Typography>
        )}
        {problem.tags.length > 0 && (
          <Box
            component="span"
            id={topicsId}
            hidden={!showTopics}
            sx={{
              gridColumn: '2 / -1',
              color: 'text.secondary',
              typography: 'caption',
              mt: 0.3,
              overflowWrap: 'anywhere',
            }}
          >
            {problem.tags.map((tag) => tag.name).join(', ')}
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default StudyPlanProblemRow;
