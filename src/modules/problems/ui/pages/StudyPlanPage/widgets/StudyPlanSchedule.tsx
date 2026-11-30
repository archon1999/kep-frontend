import { type MouseEvent, useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import { Box, Button, ButtonBase, Chip, Stack, Typography } from '@mui/material';
import { contentInsetSx } from 'app/theme/styles/content';
import type {
  StudyPlanDay,
  StudyPlanDetail,
} from 'modules/problems/domain/entities/problem.entity';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import MathJaxView from 'shared/components/base/MathJaxView';
import MixedText from 'shared/components/common/MixedText';
import StudyPlanDayNavigation from './StudyPlanDayNavigation';
import StudyPlanProblemRow from './StudyPlanProblemRow';

const topicLimit = 2;

const StudyPlanSchedule = ({
  plan,
  selectedDay,
  nextProblemId,
}: {
  plan: StudyPlanDetail;
  selectedDay: StudyPlanDay;
  nextProblemId?: number;
}) => {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const heading = useRef<HTMLHeadingElement>(null);
  const topicsPrefix = useId();
  const [showTopics, setShowTopics] = useState(false);
  const topicsId = (problemId: number) => `${topicsPrefix}-${problemId}`;
  const topicRegions = selectedDay.problems
    .filter((problem) => problem.tags.length > topicLimit)
    .map((problem) => topicsId(problem.id));
  const revealDay = useRef<number | null>(null);
  const searchFor = (day: number) => {
    const next = new URLSearchParams(params);
    next.set('day', String(day));
    return next.toString();
  };
  const position = plan.days.findIndex((day) => day.day === selectedDay.day);
  const dayLabel = t('problems.studyPlans.dayLabel', { day: selectedDay.day });
  const solved = selectedDay.problems.filter((p) => p.userInfo?.hasSolved).length;
  const adjacentDays = [
    { label: t('problems.studyPlans.previousDay'), day: plan.days[position - 1], backward: true },
    { label: t('problems.studyPlans.nextDay'), day: plan.days[position + 1], backward: false },
  ];

  const keepLessonInView = (event: MouseEvent<HTMLAnchorElement>, fromFooter = false) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    const top = heading.current?.getBoundingClientRect().top;
    if (fromFooter || (top != null && (top < 0 || top > window.innerHeight))) {
      revealDay.current = Number(new URL(event.currentTarget.href).searchParams.get('day'));
    }
  };

  useEffect(() => {
    if (revealDay.current !== selectedDay.day) return;
    revealDay.current = null;
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: 'start' });
  }, [selectedDay.day]);

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(235px, 27%) minmax(0, 1fr)' },
        alignItems: 'start',
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      <StudyPlanDayNavigation
        days={plan.days}
        currentDay={selectedDay.day}
        searchFor={searchFor}
        onDayClick={keepLessonInView}
      />
      <Box
        component="section"
        aria-labelledby="study-day-heading"
        sx={{ ...contentInsetSx, minWidth: 0 }}
      >
        <Chip
          component="span"
          variant="category"
          icon={<span className="kep-pixel-cross" aria-hidden="true" />}
          label={dayLabel}
        />
        <Typography
          ref={heading}
          tabIndex={-1}
          id="study-day-heading"
          component="h2"
          aria-live="polite"
          sx={{
            mt: 1,
            fontFamily: 'var(--kep-reading-font)',
            fontSize: 'clamp(1.5rem, 2.4vw, 2.125rem)',
            fontWeight: 500,
            lineHeight: 1.2,
            letterSpacing: '-.025em',
            overflowWrap: 'anywhere',
            scrollMarginTop: 'calc(var(--kep-header-height) + 12px)',
            '&:focus-visible': {
              outline: '2px solid',
              outlineColor: 'primary.main',
              outlineOffset: 3,
            },
          }}
        >
          <MixedText>{selectedDay.title || dayLabel}</MixedText>
        </Typography>
        {selectedDay.description && (
          <MathJaxView
            rawHtml={selectedDay.description}
            sx={{
              mt: 0.75,
              color: 'text.secondary',
              overflowX: 'auto',
              overflowWrap: 'anywhere',
              '& p': { my: 0.25 },
              '& img': { maxWidth: '100%', height: 'auto' },
            }}
          />
        )}

        {selectedDay.problems.length ? (
          <Box sx={{ mt: { xs: 1.75, md: 2.5 } }}>
            <Stack direction="row" alignItems="baseline" gap={1} flexWrap="wrap" sx={{ mb: 0.75 }}>
              <Typography component="h3" variant="subtitle1" sx={{ fontWeight: 600 }}>
                {t('problems.title')}
              </Typography>
              <Typography
                component="span"
                variant="caption"
                color="text.secondary"
                sx={{ fontVariantNumeric: 'tabular-nums' }}
              >
                {t('problems.studyPlans.solvedFraction', {
                  solved,
                  total: selectedDay.problems.length,
                })}
              </Typography>
              {topicRegions.length > 0 && (
                <ButtonBase
                  aria-expanded={showTopics}
                  aria-controls={topicRegions.join(' ')}
                  onClick={() => setShowTopics(!showTopics)}
                  sx={{
                    ml: 'auto',
                    minHeight: 32,
                    px: 0.5,
                    typography: 'caption',
                    color: 'text.secondary',
                    textDecoration: 'underline',
                    textUnderlineOffset: '0.2em',
                    '&:hover, &:focus-visible': { color: 'primary.main' },
                    '&:focus-visible': { outline: '2px solid', outlineOffset: 1 },
                  }}
                >
                  {t(
                    showTopics
                      ? 'problems.studyPlans.hideTopics'
                      : 'problems.studyPlans.showTopics',
                  )}
                </ButtonBase>
              )}
            </Stack>
            <Box
              component="ul"
              sx={{ listStyle: 'none', p: 0, m: 0, borderTop: 1, borderColor: 'divider' }}
            >
              {selectedDay.problems.map((problem) => (
                <StudyPlanProblemRow
                  key={problem.id}
                  problem={problem}
                  planId={plan.id}
                  topicLimit={topicLimit}
                  showTopics={showTopics}
                  topicsId={topicsId(problem.id)}
                  upNext={problem.id === nextProblemId}
                />
              ))}
            </Box>
          </Box>
        ) : (
          <Typography variant="body2" color="text.secondary" mt={2}>
            {t('problems.studyPlans.noProblems')}
          </Typography>
        )}
        {plan.days.length > 1 && (
          <Stack direction="row" justifyContent="space-between" flexWrap="wrap" gap={1} mt={2}>
            {adjacentDays.map(
              ({ label, day, backward }) =>
                day && (
                  <Button
                    component={RouterLink}
                    key={day.day}
                    to={{ search: searchFor(day.day) }}
                    preventScrollReset
                    onClick={(event) => keepLessonInView(event, true)}
                    variant={backward ? 'text' : 'outlined'}
                    size="small"
                    startIcon={backward && <IconifyIcon icon="mdi:arrow-left" aria-hidden />}
                    endIcon={!backward && <IconifyIcon icon="mdi:arrow-right" aria-hidden />}
                    sx={{ minHeight: 40, ml: backward ? 0 : 'auto' }}
                  >
                    {label}
                  </Button>
                ),
            )}
          </Stack>
        )}
      </Box>
    </Box>
  );
};
export default StudyPlanSchedule;
