import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, LinearProgress, Stack, Typography } from '@mui/material';
import IconifyIcon from 'shared/components/base/IconifyIcon';

interface GameFrameProps {
  best: number;
  score: number;
  progress: number;
  children: ReactNode;
  showStatus?: boolean;
}

const GameFrame = ({ best, score, progress, children, showStatus = true }: GameFrameProps) => {
  const { t } = useTranslation();
  const currentProgress = Math.max(0, Math.min(100, progress));
  return (
    <Box sx={{ width: 1, minWidth: 0 }}>
      {showStatus && (
        <Stack gap={1.5} sx={{ mb: { xs: 1.5, md: 2.5 } }}>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            gap={1}
            flexWrap="wrap"
          >
            <Stack direction="row" alignItems="baseline" gap={0.75}>
              <Typography
                component="span"
                variant="metric"
                color="primary.main"
                sx={{ fontSize: { xs: 24, md: 30 } }}
              >
                {score}
              </Typography>
              <Typography component="span" variant="body2" color="text.secondary">
                {t('games.points')}
              </Typography>
            </Stack>
            <Stack direction="row" alignItems="center" gap={0.75}>
              <IconifyIcon icon="mdi:trophy-outline" width={18} sx={{ color: 'var(--kep-gold)' }} />
              <Typography variant="body2" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                {t('gamesMinis.common.best', { best })}
              </Typography>
            </Stack>
          </Stack>
          <LinearProgress
            variant="determinate"
            value={currentProgress}
            aria-label={t('games.progress')}
            sx={{ height: 3, borderRadius: 0, bgcolor: 'action.hover' }}
          />
        </Stack>
      )}
      {children}
    </Box>
  );
};

export default GameFrame;
