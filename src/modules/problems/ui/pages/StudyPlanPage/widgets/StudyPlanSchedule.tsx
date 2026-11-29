import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import { Box, ButtonBase, Chip, IconButton, Stack, Typography } from '@mui/material';
import { contentInsetSx } from 'app/theme/styles/content';
import type {
  StudyPlanDay,
  StudyPlanDetail,
} from 'modules/problems/domain/entities/problem.entity';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import MathJaxView from 'shared/components/base/MathJaxView';
import MixedText from 'shared/components/common/MixedText';
import StudyPlanProblemRow from './StudyPlanProblemRow';

const solvedInDay = (day: StudyPlanDay) => day.problems.filter((p) => p.userInfo?.hasSolved).length;

const StudyPlanSchedule = ({
  plan,
  selectedDay,
}: {
  plan: StudyPlanDetail;
  selectedDay: StudyPlanDay;
}) => {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const selectId = useId();
  const searchFor = (day: number) => {
    const next = new URLSearchParams(params);
    next.set('day', String(day));
    return next;
  };
  const position = plan.days.findIndex((day) => day.day === selectedDay.day);
  const dayLabel = (n: number) => t('problems.studyPlans.dayLabel', { day: n });
  const title = selectedDay.title || dayLabel(selectedDay.day);
  const solved = solvedInDay(selectedDay);
  const directions = [
    {
      label: t('problems.studyPlans.previousDay'),
      day: plan.days[position - 1],
      icon: 'mdi:chevron-left',
    },
    {
      label: t('problems.studyPlans.nextDay'),
      day: plan.days[position + 1],
      icon: 'mdi:chevron-right',
    },
  ];

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(220px, 27%) minmax(0, 1fr)' },
        alignItems: 'start',
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      <Box
        component="nav"
        aria-label={t('problems.studyPlans.scheduleTitle')}
        sx={{
          display: { xs: 'none', md: 'block' },
          borderRight: 1,
          borderColor: 'divider',
          alignSelf: 'stretch',
          bgcolor: 'background.paper',
        }}
      >
        <Typography
          component="h2"
          variant="subtitle1"
          sx={{ px: 'var(--kep-content-inset)', pt: 3, pb: 1.5, fontWeight: 600 }}
        >
          {t('problems.studyPlans.scheduleTitle')}
        </Typography>
        <Box component="ol" sx={{ p: 0, m: 0, mb: 2, listStyle: 'none' }}>
          {plan.days.map((day) => {
            const count = solvedInDay(day);
            const active = day.day === selectedDay.day;
            const complete = day.problems.length > 0 && count === day.problems.length;
            return (
              <Box component="li" key={day.day}>
                <ButtonBase
                  component={RouterLink}
                  to={{ search: searchFor(day.day).toString() }}
                  preventScrollReset
                  aria-current={active ? 'step' : undefined}
                  aria-label={`${dayLabel(day.day)}. ${day.title}. ${t('problems.studyPlans.progressSubtitle', { solved: count, total: day.problems.length })}`}
                  sx={{
                    width: '100%',
                    textAlign: 'start',
                    justifyContent: 'flex-start',
                    gap: 1.25,
                    pl: 'var(--kep-content-inset)',
                    pr: { md: 2, lg: 3 },
                    py: 1.25,
                    minHeight: 46,
                    borderRadius: 0,
                    '&:hover': { bgcolor: 'action.hover' },
                    '&[aria-current="step"]': {
                      bgcolor: 'color-mix(in srgb, var(--kep-logo-ice) 9%, var(--kep-panel))',
                      boxShadow: 'inset 3px 0 var(--kep-logo-ice)',
                    },
                    '&:focus-visible': {
                      outline: '2px solid',
                      outlineColor: 'primary.main',
                      outlineOffset: -2,
                    },
                  }}
                >
                  <Typography
                    component="span"
                    variant="metric"
                    sx={{
                      flexShrink: 0,
                      fontSize: 15,
                      minWidth: '2ch',
                      color: active ? 'primary.main' : 'text.secondary',
                    }}
                  >
                    {String(day.day).padStart(2, '0')}
                  </Typography>
                  <Typography
                    component="span"
                    variant="body2"
                    sx={{
                      flex: 1,
                      minWidth: 0,
                      overflowWrap: 'anywhere',
                      fontWeight: active ? 650 : 450,
                    }}
                  >
                    {day.title || dayLabel(day.day)}
                  </Typography>
                  {complete ? (
                    <IconifyIcon
                      icon="mdi:check-circle-outline"
                      aria-hidden
                      sx={{ fontSize: 16, color: 'success.main' }}
                    />
                  ) : (
                    <Typography
                      component="span"
                      variant="caption"
                      color="text.secondary"
                      sx={{ flexShrink: 0, fontVariantNumeric: 'tabular-nums' }}
                    >
                      {count}/{day.problems.length}
                    </Typography>
                  )}
                </ButtonBase>
              </Box>
            );
          })}
        </Box>
      </Box>
      <Box
        component="section"
        aria-labelledby="study-day-heading"
        sx={{ ...contentInsetSx, minWidth: 0 }}
      >
        <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1.25}>
          <Chip
            component="span"
            variant="category"
            icon={<span className="kep-pixel-cross" aria-hidden="true" />}
            label={dayLabel(selectedDay.day)}
            sx={{ display: { xs: 'none', md: 'inline-flex' } }}
          />
          <Box sx={{ flex: 1, minWidth: 0, display: { xs: 'block', md: 'none' } }}>
            <Typography
              component="label"
              htmlFor={selectId}
              variant="caption"
              color="text.secondary"
              sx={{ display: 'block', mb: 0.5 }}
            >
              {t('problems.studyPlans.scheduleTitle')}
            </Typography>
            <Box
              id={selectId}
              component="select"
              value={selectedDay.day}
              onChange={(event) =>
                setParams(searchFor(Number(event.target.value)), { preventScrollReset: true })
              }
              sx={{
                maxWidth: '100%',
                width: '100%',
                minHeight: 38,
                border: 1,
                borderColor: 'divider',
                color: 'text.primary',
                bgcolor: 'background.paper',
                font: 'inherit',
                fontSize: 14,
                px: 1,
                '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main' },
              }}
            >
              {plan.days.map((day) => (
                <option key={day.day} value={day.day}>
                  {dayLabel(day.day)}
                  {day.title && ` · ${day.title}`}
                </option>
              ))}
            </Box>
          </Box>
          <Stack direction="row" gap={0.5} alignSelf={{ xs: 'flex-end', md: 'center' }}>
            {directions.map(({ day, label, icon }) => (
              <IconButton
                key={icon}
                component={RouterLink}
                to={{ search: searchFor(day?.day ?? selectedDay.day).toString() }}
                preventScrollReset
                disabled={!day}
                aria-label={label}
                title={label}
                sx={{ width: 38, height: 38, border: 1, borderColor: 'divider' }}
              >
                <IconifyIcon icon={icon} aria-hidden sx={{ fontSize: 20 }} />
              </IconButton>
            ))}
          </Stack>
        </Stack>
        <Box sx={{ mt: { xs: 2.25, md: 1.25 } }}>
          <Typography
            id="study-day-heading"
            component="h2"
            aria-live="polite"
            sx={{
              fontFamily: 'var(--kep-reading-font)',
              fontSize: 'clamp(1.5rem, 2.4vw, 2.125rem)',
              fontWeight: 500,
              lineHeight: 1.2,
              letterSpacing: '-.025em',
              overflowWrap: 'anywhere',
            }}
          >
            <MixedText>{title}</MixedText>
          </Typography>
          {selectedDay.description && (
            <MathJaxView
              rawHtml={selectedDay.description}
              sx={{
                mt: 1,
                color: 'text.secondary',
                overflowX: 'auto',
                overflowWrap: 'anywhere',
                '& p': { my: 0.35 },
                '& img': { maxWidth: '100%', height: 'auto' },
              }}
            />
          )}
        </Box>
        {selectedDay.problems.length ? (
          <Box sx={{ mt: { xs: 2.5, md: 3 } }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
              <Typography component="h3" variant="label">
                {t('problems.title')}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {t('problems.studyPlans.progressSubtitle', {
                  solved,
                  total: selectedDay.problems.length,
                })}
              </Typography>
            </Stack>
            <Box
              component="ul"
              sx={{ listStyle: 'none', p: 0, m: 0, borderBottom: 1, borderColor: 'divider' }}
            >
              {selectedDay.problems.map((problem) => (
                <StudyPlanProblemRow key={problem.id} problem={problem} planId={plan.id} />
              ))}
            </Box>
          </Box>
        ) : (
          <Typography variant="body2" color="text.secondary" mt={2}>
            {t('problems.studyPlans.noProblems')}
          </Typography>
        )}
      </Box>
    </Box>
  );
};

export default StudyPlanSchedule;
