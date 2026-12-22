import { useTranslation } from 'react-i18next';
import { Box, Stack, Typography } from '@mui/material';
import type { FinalNomination } from 'modules/contests/domain/entities/final-awards';
import IconifyIcon from 'shared/components/base/IconifyIcon';

const icons: Record<string, string> = {
  female: 'mdi:star-outline',
  youngest: 'mdi:sprout',
  veteran: 'mdi:shield-star-outline',
  solution: 'mdi:code-braces',
  lastMinute: 'mdi:timer-outline',
  persistent: 'mdi:flag-checkered',
};

export function RevoNominations({ entries }: { entries: FinalNomination[] }) {
  const { t } = useTranslation();
  const root = 'competitionEvents.events.revo2026.nominations.';
  const firsts = entries.filter((item) => item.key.startsWith('firstBlood:') && item.winner);
  return (
    <Stack gap={2}>
      {firsts.length > 0 && (
        <Box
          sx={{
            border: 1,
            borderColor: 'divider',
            bgcolor: 'background.paper',
            p: { xs: 2, md: 3 },
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
            <IconifyIcon icon="mdi:lightning-bolt-outline" color="primary.main" fontSize={24} />
            <Typography variant="h5" component="h3">
              {t(root + 'firstBlood.title')}
            </Typography>
          </Stack>
          <Box
            component="ul"
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2,minmax(0,1fr))',
                lg: 'repeat(3,minmax(0,1fr))',
              },
              m: 0,
              p: 0,
              listStyle: 'none',
              columnGap: 3,
            }}
          >
            {firsts.map((item) => (
              <Typography
                key={item.key}
                component="li"
                fontWeight={600}
                sx={{ py: 1.5, borderTop: 1, borderColor: 'divider', overflowWrap: 'anywhere' }}
              >
                {item.winner?.name}
              </Typography>
            ))}
          </Box>
        </Box>
      )}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2,minmax(0,1fr))',
            lg: 'repeat(3,minmax(0,1fr))',
          },
          gap: 1.5,
        }}
      >
        {entries.map(({ key, winner }) => {
          if (key.startsWith('firstBlood:') || !winner) return null;
          return (
            <Stack
              component="article"
              key={key}
              sx={{
                p: 2.5,
                bgcolor: 'background.paper',
                border: 1,
                borderColor: 'divider',
                overflowWrap: 'anywhere',
              }}
            >
              <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.5 }}>
                <IconifyIcon icon={icons[key]} color="primary.main" fontSize={21} />
                <Typography variant="subtitle2" component="h3" color="text.secondary">
                  {t(root + key + '.title')}
                </Typography>
              </Stack>
              <Typography variant="h6" sx={{ mt: 'auto' }}>
                {winner.name}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                @{winner.username}
              </Typography>
            </Stack>
          );
        })}
      </Box>
    </Stack>
  );
}
