import { useTranslation } from 'react-i18next';
import { Box, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import type { AwardEntry, PrizePlace } from 'modules/contests/domain/entities/final-awards';
import { RevoPodium } from 'modules/contests/ui/shared/components/competition-events/RevoPodium';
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
      <RevoPodium places={places} editor={editor} />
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
