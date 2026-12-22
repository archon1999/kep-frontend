import { useTranslation } from 'react-i18next';
import { Box, Button, Stack, Typography } from '@mui/material';
import IconifyIcon from 'shared/components/base/IconifyIcon';

const archives = ['uz', 'en', 'ru'] as const;

export function RevoEditorials() {
  const { t } = useTranslation();
  const root = 'competitionEvents.events.revo2026.editorials.';
  return (
    <Stack gap={2}>
      <Typography color="text.secondary">{t(root + 'summary')}</Typography>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0,1fr))' },
          gap: 1.5,
        }}
      >
        {archives.map((lang) => {
          const name = 'REVO-CUP-2026-Editorials-' + lang.toUpperCase() + '.zip';
          const label = t(root + lang);
          return (
            <Button
              key={lang}
              component="a"
              variant="outlined"
              href={'/revo-cup-2026/editorials/' + name}
              download={name}
              hrefLang={lang}
              aria-label={t(root + 'download', { language: label })}
              sx={{
                p: 2.5,
                borderRadius: 0,
                gap: 1.5,
                justifyContent: 'space-between',
                textTransform: 'none',
                bgcolor: 'background.paper',
              }}
            >
              <Stack component="span" alignItems="flex-start" spacing={0.5}>
                <Typography component="span" variant="h6" color="text.primary" lang={lang}>
                  {label}
                </Typography>
                <Typography component="span" variant="body2" color="text.secondary">
                  {t(root + 'format')}
                </Typography>
              </Stack>
              <IconifyIcon icon="mdi:download-outline" fontSize={26} />
            </Button>
          );
        })}
      </Box>
    </Stack>
  );
}
