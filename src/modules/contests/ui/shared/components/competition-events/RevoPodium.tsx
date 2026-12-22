import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Stack, Typography, alpha } from '@mui/material';
import type { PrizePlace } from 'modules/contests/domain/entities/final-awards';
import IconifyIcon from 'shared/components/base/IconifyIcon';

const medal = ['#e4b655', '#9eadc4', '#c98862'];

export function RevoPodium({
  places,
  editor,
}: {
  places: PrizePlace[];
  editor?: (entry: PrizePlace | undefined) => ReactNode;
}) {
  const { t, i18n } = useTranslation();
  const amount = (n: number) =>
    new Intl.NumberFormat(i18n.language).format(n) + ' ' + t('competitionEvents.currency');
  const label = (n: number) => t('competitionEvents.place', { rank: n });
  return (
    <Box
      sx={{
        display: 'grid',
        gap: 1.5,
        gridTemplateColumns: { xs: '1fr', md: '1fr 1.18fr 1fr' },
        alignItems: 'end',
      }}
    >
      {[2, 1, 3].map((pos) => {
        const item = places.find((p) => p.place === pos);
        const accent = medal[pos - 1];
        return (
          <Box
            component="article"
            key={pos}
            aria-label={label(pos)}
            sx={{
              order: { xs: pos, md: 0 },
              minWidth: 0,
              position: 'relative',
              overflow: 'hidden',
              p: { xs: 2.5, md: 3 },
              minHeight: { xs: 160, md: pos === 1 ? 240 : 204 },
              border: '1px solid',
              borderColor: alpha(accent, 0.5),
              borderTop: '3px solid ' + accent,
              bgcolor: 'background.paper',
              backgroundImage: `linear-gradient(135deg, ${alpha(accent, 0.16)}, transparent 72%)`,
              color: 'text.primary',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <Typography
              aria-hidden
              sx={{
                position: 'absolute',
                right: 8,
                top: -19,
                fontSize: { xs: 108, md: 154 },
                fontWeight: 800,
                lineHeight: 1.1,
                color: alpha(accent, 0.11),
                pointerEvents: 'none',
              }}
            >
              {pos}
            </Typography>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ color: 'text.primary' }}>
              <IconifyIcon
                icon={pos === 1 ? 'mdi:trophy-outline' : 'mdi:medal-outline'}
                sx={{ color: accent, fontSize: 24 }}
              />
              <Typography variant="overline">{label(pos)}</Typography>
              {editor?.(item)}
            </Stack>
            <Box sx={{ position: 'relative', mt: 2 }}>
              <Typography
                variant={pos === 1 ? 'h4' : 'h5'}
                sx={{ fontWeight: 700, overflowWrap: 'anywhere', lineHeight: 1.18 }}
              >
                {item?.winner?.name ?? t('contests.awards.pending')}
              </Typography>
              {item?.winner && (
                <Typography variant="body2" color="text.secondary">
                  {item.winner.username}
                </Typography>
              )}
            </Box>
            <Typography
              variant="subtitle1"
              sx={{ mt: 2, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}
            >
              {amount(item?.prize ?? [30e6, 20e6, 10e6][pos - 1])}
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
}
