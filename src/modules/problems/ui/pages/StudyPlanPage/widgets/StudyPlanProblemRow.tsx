import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Card, Stack, Typography } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { getStudyPlanProblemPath } from 'app/routes/resources';
import { interactiveContentSx } from 'app/theme/styles/content';
import { getDifficultyLabelKey } from 'modules/problems/config/difficulty';
import type { StudyPlanDayProblem } from 'modules/problems/domain/entities/problem.entity';
import {
  ProblemDifficultyChip,
  ProblemRatingChip,
} from 'modules/problems/ui/shared/components/ProblemBadges';

type Props = {
  problem: StudyPlanDayProblem;
  planId: number;
  upNext: boolean;
  showTopics: boolean;
  topicsId: string;
  topicLimit: number;
};

const StudyPlanProblemRow = ({
  problem,
  planId,
  upNext,
  showTopics,
  topicsId,
  topicLimit,
}: Props) => {
  const { t } = useTranslation();
  const solved = problem.userInfo?.hasSolved;
  const attempted = problem.userInfo?.hasAttempted;
  const status = solved
    ? t('problems.statusSolved')
    : attempted
      ? t('problems.studyPlans.attempted')
      : t('problems.studyPlans.notStarted');
  const key = getDifficultyLabelKey(problem.difficulty);
  const label = key ? t(key) : problem.difficultyTitle;
  const rest = problem.tags.slice(topicLimit);

  return (
    <li>
      <Card
        variant="section"
        component={RouterLink}
        to={getStudyPlanProblemPath(planId, problem.id)}
        sx={{
          ...interactiveContentSx,
          display: 'grid',
          gridTemplateColumns: {
            xs: '18px minmax(0, 1fr) auto',
            sm: '20px minmax(0, 1fr) auto 5rem',
          },
          gridTemplateAreas: {
            xs: '"status name name" ". badges action"',
            sm: '"status name badges action"',
          },
          alignItems: 'center',
          columnGap: { xs: 1, sm: 1.25 },
          rowGap: 0.85,
          px: { xs: 1.25, sm: 2 },
          py: { xs: 1.5, sm: 1.75 },
          minHeight: { xs: 64, sm: 72 },
          textDecoration: 'none',
          borderInlineStart: (theme) =>
            `2px solid ${upNext ? theme.vars.palette.primary.main : 'transparent'}`,
          bgcolor: upNext ? 'action.hover' : undefined,
          '&:hover .problem-name, &:focus-visible .problem-name': { color: 'primary.main' },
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
            display: 'inline-grid',
            placeItems: 'center',
            boxSizing: 'border-box',
            width: 18,
            height: 18,
            border: '1.5px solid',
            borderRadius: '50%',
            color: solved ? 'success.main' : attempted ? 'warning.main' : 'text.disabled',
            fontFamily: 'system-ui, sans-serif',
            fontSize: 12,
            fontWeight: 700,
            lineHeight: 1,
          }}
        >
          {solved ? (
            <span aria-hidden="true">✓</span>
          ) : attempted ? (
            <Box
              component="span"
              aria-hidden
              sx={{
                width: 5,
                height: 6,
                borderLeft: '1.5px solid',
                borderBottom: '1.5px solid',
                transform: 'translate(1px, -1px)',
              }}
            />
          ) : null}
        </Box>

        <Box sx={{ gridArea: 'name', minWidth: 0 }}>
          <Typography
            component="h4"
            variant="subtitle1"
            fontWeight={600}
            className="problem-name"
            sx={{ lineHeight: 1.3, overflowWrap: 'anywhere' }}
          >
            <Box component="span" sx={{ fontVariantNumeric: 'tabular-nums' }}>
              {problem.id}.
            </Box>{' '}
            {problem.title}
          </Typography>
          {problem.tags.length > 0 && (
            <Typography
              component="div"
              variant="body2"
              color="text.secondary"
              sx={{ mt: 0.4, fontSize: 13, overflowWrap: 'anywhere' }}
            >
              {problem.tags
                .slice(0, topicLimit)
                .map((tag) => tag.name)
                .join(' · ')}
              {rest.length > 0 && (
                <>
                  <Box
                    component="span"
                    hidden={showTopics}
                    sx={{ ml: 0.75, fontVariantNumeric: 'tabular-nums' }}
                  >
                    +{rest.length}
                  </Box>
                  <span id={topicsId} hidden={!showTopics}>
                    {' '}
                    · {rest.map((tag) => tag.name).join(' · ')}
                  </span>
                </>
              )}
            </Typography>
          )}
        </Box>

        <Stack
          direction="row"
          flexWrap="wrap"
          gap={0.75}
          alignItems="center"
          sx={{ gridArea: 'badges' }}
        >
          <ProblemDifficultyChip difficulty={problem.difficulty} label={label} />
          <ProblemRatingChip rating={problem.problemRating} />
        </Stack>
        <Typography
          component="span"
          variant="body2"
          sx={{
            gridArea: 'action',
            justifySelf: 'end',
            color: upNext ? 'primary.main' : 'text.secondary',
            whiteSpace: 'nowrap',
            fontWeight: 550,
          }}
        >
          {upNext && (
            <>
              <Box component="span" sx={visuallyHidden}>
                {t('problems.studyPlans.upNext')}.{' '}
              </Box>
              {t('problems.studyPlans.solve')}{' '}
            </>
          )}
          <span aria-hidden="true">→</span>
        </Typography>
      </Card>
    </li>
  );
};

export default StudyPlanProblemRow;
