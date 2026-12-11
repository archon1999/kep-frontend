import { useTranslation } from 'react-i18next';
import { Box, IconButton, Stack, Tooltip, Typography, alpha } from '@mui/material';
import type { AwardEntry, PrizePlace } from 'modules/contests/domain/entities/final-awards';
import IconifyIcon from 'shared/components/base/IconifyIcon';

export type EditAward = (entry: AwardEntry, title: string) => void;
export function EditButton({ title, click }: { title: string; click: () => void }) {
  return (
    <Tooltip title={title}>
      <IconButton aria-label={title} size="small" onClick={click}>
        <IconifyIcon icon="mdi:pencil-outline" fontSize={18} />
      </IconButton>
    </Tooltip>
  );
}
const medal = ['#e4b655', '#9eadc4', '#c98862'];
export default function PrizePlaces({ places, edit }: { places: PrizePlace[]; edit: EditAward }) {
  const { t, i18n } = useTranslation();
  const amount = (n: number) =>
    new Intl.NumberFormat(i18n.language).format(n) + ' ' + t('competitionEvents.currency');
  const label = (n: number) => t('competitionEvents.place', { rank: n });
  const editor = (entry: PrizePlace | undefined) =>
    entry?.choices?.length ? (
      <EditButton
        title={t('contests.awards.choose') + ' · ' + label(entry.place)}
        click={() => edit(entry, label(entry.place))}
      />
    ) : null;
  return (
    <Stack spacing={2.5}>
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
                {editor(item)}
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
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
          gap: 2,
          alignItems: 'start',
        }}
      >
        {[
          [4, 10, 2e6],
          [11, 20, 1e6],
        ].map(([from, to, cash]) => {
          const group = places.filter((row) => row.place >= from && row.place <= to);
          return (
            <Box
              component="section"
              key={from}
              sx={{ border: 1, borderColor: 'divider', bgcolor: 'background.paper', minWidth: 0 }}
            >
              <Stack
                direction="row"
                alignItems="baseline"
                justifyContent="space-between"
                flexWrap="wrap"
                gap={1}
                sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}
              >
                <Typography variant="h6">{t('contests.awards.places', { from, to })}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {t('contests.awards.each', { amount: amount(cash) })}
                </Typography>
              </Stack>
              {group.length ? (
                group.map((row) => (
                  <Stack
                    key={row.place}
                    direction="row"
                    alignItems="center"
                    spacing={1.5}
                    sx={{
                      minHeight: 52,
                      px: 2,
                      py: 0.7,
                      '&:not(:last-child)': { borderBottom: 1, borderColor: 'divider' },
                    }}
                  >
                    <Typography
                      color="text.secondary"
                      sx={{ minWidth: 27, fontVariantNumeric: 'tabular-nums' }}
                    >
                      {row.disputed ? row.place : row.rank}
                    </Typography>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography fontWeight={600} sx={{ overflowWrap: 'anywhere' }}>
                        {row.winner?.name ?? t('contests.awards.pending')}
                      </Typography>
                      {row.winner && (
                        <Typography variant="caption" color="text.secondary">
                          {row.winner.username}
                        </Typography>
                      )}
                    </Box>
                    {editor(row)}
                  </Stack>
                ))
              ) : (
                <Typography variant="body2" color="text.secondary" sx={{ p: 2 }}>
                  {t('contests.awards.noPlaces')}
                </Typography>
              )}
            </Box>
          );
        })}
      </Box>
    </Stack>
  );
}
