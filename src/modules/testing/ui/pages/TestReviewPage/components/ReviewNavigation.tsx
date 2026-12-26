import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router';
import { Box, Button, Stack, Typography } from '@mui/material';
import type { useTestReviewPage } from 'modules/testing/application/hooks/useTestReviewPage';
import { reviewStatus } from 'modules/testing/domain/utils/test-review';
import IconifyIcon from 'shared/components/base/IconifyIcon';

export type ReviewModel = ReturnType<typeof useTestReviewPage>;
export const reviewTones = {
  correct: { color: 'success.main', icon: 'mdi:check-circle-outline' },
  incorrect: { color: 'error.main', icon: 'mdi:close-circle-outline' },
  skipped: { color: 'text.secondary', icon: 'mdi:circle-outline' },
} as const;

export default function ReviewNavigation({ review }: { review: ReviewModel }) {
  const { t } = useTranslation();
  const { questions, counts, filtered, mistakes, current, visible, linkTo } = review;
  const firstMiss = questions.find((q) => reviewStatus(q) !== 'correct');
  const target = filtered || reviewStatus(current) !== 'correct' ? current : firstMiss;
  const statuses = ['correct', 'incorrect', 'skipped'] as const;
  return (
    <>
      <Stack gap={1.5}>
        <Stack aria-hidden direction="row" sx={{ height: 4, overflow: 'hidden' }}>
          {statuses.map((key) => (
            <Box
              key={key}
              sx={{
                width: (100 * counts[key]) / questions.length + '%',
                bgcolor: reviewTones[key].color,
              }}
            />
          ))}
        </Stack>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'repeat(3,minmax(0,1fr))', md: '1fr' },
            gap: 1,
          }}
        >
          {statuses.map((key) => (
            <Stack
              key={key}
              direction={{ xs: 'column-reverse', md: 'row' }}
              alignItems={{ xs: 'start', md: 'center' }}
              gap={{ xs: 0.25, md: 1.25 }}
            >
              <IconifyIcon
                icon={reviewTones[key].icon}
                sx={{
                  display: { xs: 'none', md: 'block' },
                  color: reviewTones[key].color,
                  fontSize: 18,
                }}
              />
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 500,
                  fontSize: { xs: '0.85rem', md: '0.95rem' },
                  overflowWrap: 'anywhere',
                }}
              >
                {t('tests.review.' + key)}
              </Typography>
              <Typography
                variant="metric"
                color={reviewTones[key].color}
                sx={{ fontSize: 20, ml: { md: 'auto' }, lineHeight: 1.25 }}
              >
                {counts[key]}
              </Typography>
            </Stack>
          ))}
        </Box>
      </Stack>
      {mistakes > 0 && target && (
        <Button
          component={RouterLink}
          to={linkTo(target.number, !filtered)}
          variant={filtered ? 'contained' : 'outlined'}
          aria-pressed={filtered}
          startIcon={
            <IconifyIcon icon={filtered ? 'mdi:view-grid-outline' : 'mdi:filter-variant'} />
          }
          sx={{ minHeight: 40 }}
        >
          {filtered
            ? t('tests.review.all', { total: questions.length })
            : t('tests.review.mistakes', { total: mistakes })}
        </Button>
      )}
      <Box
        component="nav"
        aria-label={t('tests.questions')}
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(auto-fill,minmax(40px,1fr))',
            md: 'repeat(5,minmax(0,1fr))',
          },
          gap: 0.875,
          maxHeight: { xs: 142, md: '50vh' },
          overflowY: 'auto',
          p: '2px',
        }}
      >
        {visible.map((q) => {
          const key = reviewStatus(q);
          const active = current.number === q.number;
          const color = reviewTones[key].color;
          return (
            <Button
              component={RouterLink}
              key={q.number}
              to={linkTo(q.number)}
              aria-current={active ? 'step' : undefined}
              aria-label={
                t('tests.questionLabel', { index: q.number, total: questions.length }) +
                ', ' +
                t('tests.review.' + key)
              }
              variant="outlined"
              sx={{
                minWidth: 0,
                maxWidth: 64,
                p: 0,
                height: 42,
                borderRadius: 0,
                fontFamily: 'var(--kep-display-font)',
                fontSize: 18,
                color,
                borderColor: active ? color : 'divider',
                bgcolor: active ? 'action.selected' : 'transparent',
                boxShadow: active ? 'inset 0 -2px currentColor' : 'none',
                '&:hover': { borderColor: color, bgcolor: 'action.hover' },
              }}
            >
              {String(q.number).padStart(2, '0')}
            </Button>
          );
        })}
      </Box>
    </>
  );
}
