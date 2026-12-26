import { Link as RouterLink } from 'react-router';
import { Box, Link, Stack, Typography } from '@mui/material';
import { getResourceById, resources } from 'app/routes/resources';
import type { Assessment } from 'modules/individual/domain';
import { Count, useJournalText } from 'modules/individual/ui/shared';
import IconifyIcon from 'shared/components/base/IconifyIcon';

function Score({ solved, total }: { solved: number; total: number }) {
  return (
    <Box component="span" sx={{ fontWeight: 650, fontSize: '1.125rem', whiteSpace: 'nowrap' }}>
      {solved}
      <Box
        component="span"
        sx={{ fontSize: '0.9375rem', color: 'text.secondary', fontWeight: 500 }}
      >
        {' '}
        / {total}
      </Box>
    </Box>
  );
}

export function AssessmentHistory({ exam, showDate }: { exam: Assessment; showDate: boolean }) {
  const { t, date } = useJournalText();
  const { attempts, total, available } = exam;
  const multiple = attempts.length > 1;
  const best = Math.max(...attempts.map((a) => a.solved));
  const score = best / total;
  const band =
    score >= 0.9 ? 'excellent' : score >= 0.8 ? 'good' : score >= 0.6 ? 'revise' : 'relearn';
  return (
    <Box
      component="details"
      sx={{
        mt: 2.25,
        fontVariantNumeric: 'tabular-nums',
        '&[open] summary svg': { transform: 'rotate(180deg)' },
      }}
    >
      <Box
        component="summary"
        sx={{
          display: { xs: 'grid', sm: 'flex' },
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          alignItems: 'center',
          flexWrap: 'wrap',
          columnGap: { xs: 1.5, sm: 2.5, lg: 4.5 },
          rowGap: 1.5,
          '& > span:not(:last-child)': { display: 'flex', flexDirection: 'column', gap: 0.375 },
          '& > span:not(:last-child) > span:first-child': {
            typography: 'body2',
            color: 'text.secondary',
          },
          cursor: 'pointer',
          listStyle: 'none',
          '&::-webkit-details-marker': { display: 'none' },
          '&:hover > span:last-child': { textDecoration: 'underline' },
          '&:focus-visible': { outline: '2px solid currentColor', outlineOffset: 4 },
        }}
      >
        {multiple && (
          <span>
            <span>{t('firstScore')}</span>
            <Score solved={attempts[0].solved} total={total} />
          </span>
        )}
        <span>
          <span>{t(multiple ? 'bestScore' : 'score')}</span>
          <Score solved={best} total={total} />
        </span>
        {showDate && available && (
          <span>
            <span>{t('retest')}</span>
            <Typography
              component="time"
              dateTime={available}
              sx={{ fontWeight: 600, lineHeight: 1.6875 }}
            >
              {date(available.slice(0, 10))}
            </Typography>
          </span>
        )}
        <Typography
          component="span"
          variant="subtitle2"
          color="primary.main"
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            ml: { sm: 'auto' },
            minHeight: 36,
            fontSize: '0.9375rem',
            gap: 0.75,
          }}
        >
          <span>
            {t('history')}
            <Count value={attempts.length} />
          </span>
          <IconifyIcon icon="mdi:chevron-down" width={20} />
        </Typography>
      </Box>
      <Stack direction="row" flexWrap="wrap" gap={1} alignItems="baseline" sx={{ pt: 2, pb: 1.5 }}>
        <Typography
          component="span"
          variant="subtitle1"
          color={score >= 0.8 ? 'success.main' : 'warning.main'}
          fontWeight={650}
        >
          {Math.round(score * 100)}%
        </Typography>
        <Typography variant="body2">{t(band)}</Typography>
      </Stack>
      {[...attempts].reverse().map((a, i) => (
        <Box
          key={a.id}
          sx={{ borderTop: 1, borderColor: 'divider', pt: 1.75, pb: 1, '&:last-child': { pb: 0 } }}
        >
          <Stack direction="row" alignItems="center" gap={{ xs: 1.25, sm: 2 }} flexWrap="wrap">
            <Box sx={{ flex: '1 1 88px', minWidth: 0 }}>
              <Typography variant="subtitle2" fontWeight={600}>
                {t('attemptNumber', { n: attempts.length - i })}
              </Typography>
              <Stack
                direction="row"
                alignItems="center"
                columnGap={1.5}
                flexWrap="wrap"
                sx={{ typography: 'body2', color: 'text.secondary', mt: 0.375 }}
              >
                <time dateTime={a.finished}>{date(a.finished.slice(0, 10))}</time>
                <Box
                  component="span"
                  sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}
                >
                  <IconifyIcon icon="mdi:clock-outline" width={15} />
                  {Math.floor(a.seconds / 60)}:{String(a.seconds % 60).padStart(2, '0')}
                </Box>
              </Stack>
            </Box>
            <Score solved={a.solved} total={total} />
            <Link
              component={RouterLink}
              to={getResourceById(resources.TestReview, a.id)}
              underline="hover"
              variant="subtitle2"
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.5,
                minHeight: 36,
                ml: { sm: 2 },
              }}
            >
              {t('analysis')}
              <IconifyIcon icon="mdi:arrow-right" width={17} />
            </Link>
          </Stack>
          {!!a.missed.length && (
            <Stack
              direction="row"
              columnGap={1.5}
              rowGap={0.75}
              flexWrap="wrap"
              sx={{ mt: 1.25, typography: 'body2', color: 'text.secondary' }}
            >
              {t('reviewLessons')}
              {a.missed.map((n) => (
                <Link
                  key={n}
                  component={RouterLink}
                  to={'?tab=tests&test=' + exam.id + '&lesson=' + n}
                  underline="hover"
                >
                  {t('lesson', { number: n })}
                </Link>
              ))}
            </Stack>
          )}
        </Box>
      ))}
    </Box>
  );
}
