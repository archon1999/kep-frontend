import { type MouseEventHandler, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import { Box, ButtonBase, Typography, useMediaQuery, useTheme } from '@mui/material';
import type { StudyPlanDay } from 'modules/problems/domain/entities/problem.entity';

type Props = {
  days: StudyPlanDay[];
  currentDay: number;
  searchFor: (day: number) => string;
  onDayClick: MouseEventHandler<HTMLAnchorElement>;
};

const StudyPlanDayNavigation = ({ days, currentDay, searchFor, onDayClick }: Props) => {
  const { t } = useTranslation();
  const rail = useRef<HTMLOListElement>(null);
  const activeLink = useRef<HTMLAnchorElement>(null);
  const narrow = useMediaQuery(useTheme().breakpoints.down('md'));

  useEffect(() => {
    const list = rail.current;
    const link = activeLink.current;
    if (!narrow || !list || !link) return;
    const bounds = list.getBoundingClientRect();
    const selected = link.getBoundingClientRect();
    if (selected.left < bounds.left || selected.right > bounds.right) {
      list.scrollBy({ left: selected.left - bounds.left - (bounds.width - selected.width) / 2 });
    }
  }, [currentDay, narrow]);

  return (
    <Box
      component="nav"
      aria-label={t('problems.studyPlans.scheduleTitle')}
      sx={{
        minWidth: 0,
        alignSelf: 'stretch',
        bgcolor: 'background.paper',
        borderBottom: { xs: 1, md: 0 },
        borderRight: { md: 1 },
        borderColor: { xs: 'divider', md: 'divider' },
      }}
    >
      <Typography
        component="h2"
        variant="label"
        color="text.secondary"
        sx={{
          px: 'var(--kep-content-inset)',
          pt: { xs: 1.25, md: 2.75 },
          pb: { xs: 0.5, md: 1.5 },
        }}
      >
        {t('problems.studyPlans.scheduleTitle')}
      </Typography>
      <Box
        ref={rail}
        component="ol"
        sx={{
          listStyle: 'none',
          m: 0,
          p: 0,
          display: { xs: 'flex', md: 'block' },
          gap: 0.5,
          px: { xs: 'var(--kep-content-inset)', md: 0 },
          pb: { xs: 1, md: 2 },
          overflowX: { xs: 'auto', md: 'visible' },
          scrollbarWidth: 'thin',
          scrollbarColor: 'var(--kep-line) transparent',
          overscrollBehaviorX: 'contain',
        }}
      >
        {days.map((day) => {
          const active = day.day === currentDay;
          const done = day.problems.filter((problem) => problem.userInfo?.hasSolved).length;
          const total = day.problems.length;
          const complete = total > 0 && done === total;
          const label = t('problems.studyPlans.dayLabel', { day: day.day });
          const progress = t('problems.studyPlans.progressSubtitle', { solved: done, total });
          return (
            <Box key={day.day} component="li" sx={{ flexShrink: 0 }}>
              <ButtonBase
                component={RouterLink}
                ref={active ? activeLink : undefined}
                to={{ search: searchFor(day.day) }}
                preventScrollReset
                onClick={onDayClick}
                aria-current={active ? 'step' : undefined}
                aria-label={[label, day.title, progress].filter(Boolean).join('. ')}
                title={day.title || label}
                sx={{
                  width: { xs: 44, md: '100%' },
                  minHeight: { xs: 44, md: 48 },
                  display: 'flex',
                  justifyContent: { xs: 'center', md: 'flex-start' },
                  textAlign: 'start',
                  gap: 1.25,
                  borderRadius: 0,
                  pl: { md: 'var(--kep-content-inset)' },
                  pr: { md: 2.5 },
                  '&:hover': { bgcolor: 'action.hover' },
                  '&[aria-current="step"]': {
                    bgcolor: { md: 'color-mix(in srgb, var(--kep-logo-ice) 9%, var(--kep-panel))' },
                    boxShadow: { md: 'inset 3px 0 var(--kep-logo-ice)' },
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
                  aria-hidden="true"
                  sx={{
                    position: 'relative',
                    fontSize: { xs: 16, md: 14 },
                    flexShrink: 0,
                    width: { xs: 40, md: 29 },
                    height: { xs: 36, md: 29 },
                    display: 'grid',
                    placeItems: 'center',
                    color: active ? 'primary.main' : complete ? 'success.main' : 'text.secondary',
                    border: 1,
                    borderColor: active ? 'primary.main' : complete ? 'success.main' : 'divider',
                    bgcolor: active
                      ? 'color-mix(in srgb, var(--kep-logo-ice) 8%, var(--kep-panel))'
                      : 'background.default',
                    '&::after':
                      done && total
                        ? {
                            content: '""',
                            position: 'absolute',
                            bottom: 0,
                            left: 0,
                            width: `${(100 * done) / total}%`,
                            height: 2,
                            bgcolor: 'success.main',
                          }
                        : undefined,
                  }}
                >
                  {String(day.day).padStart(2, '0')}
                </Typography>
                <Typography
                  component="span"
                  variant="body2"
                  sx={{
                    display: { xs: 'none', md: 'block' },
                    minWidth: 0,
                    flex: 1,
                    py: 0.75,
                    overflowWrap: 'anywhere',
                    fontWeight: active ? 600 : 450,
                  }}
                >
                  {day.title || label}
                </Typography>
                <Typography
                  component="span"
                  variant="caption"
                  sx={{
                    display: { xs: 'none', md: 'inline' },
                    flexShrink: 0,
                    color: complete ? 'success.main' : 'text.secondary',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {done}/{total}
                </Typography>
              </ButtonBase>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};

export default StudyPlanDayNavigation;
