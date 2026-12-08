import { useTranslation } from 'react-i18next';
import { Box, LinearProgress, Stack, Typography } from '@mui/material';
import type { GameId } from 'modules/games/domain';
import { gamesCatalog } from 'modules/games/ui/shared/catalog';
import IconifyIcon from 'shared/components/base/IconifyIcon';

type Props = { id: GameId; best?: number };
const MAX_SCORE = 1000;

const GameCardProgress = ({ id, best = 0 }: Props) => {
  const { t } = useTranslation();
  const game = gamesCatalog.find((entry) => entry.id === id);
  const score = Math.max(0, Math.min(MAX_SCORE, best));

  return (
    <Stack gap={1.25}>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        flexWrap="wrap"
        gap={1}
      >
        <Stack
          direction="row"
          alignItems="center"
          gap={0.75}
          sx={{ minWidth: 0, color: 'primary.main' }}
        >
          <IconifyIcon
            icon={game?.icon ?? 'mdi:gamepad-variant-outline'}
            width={17}
            sx={{ flexShrink: 0 }}
          />
          <Typography variant="caption" fontWeight={500}>
            {t(`games.catalog.${id}.type`)}
          </Typography>
        </Stack>
        {score > 0 && (
          <Stack direction="row" alignItems="center" gap={0.75}>
            <IconifyIcon icon="mdi:trophy-outline" width={16} sx={{ color: 'var(--kep-gold)' }} />
            <Typography variant="caption" sx={{ fontVariantNumeric: 'tabular-nums' }}>
              {score.toLocaleString()}{' '}
              <Box component="span" color="text.secondary">
                / {MAX_SCORE.toLocaleString()}
              </Box>
            </Typography>
          </Stack>
        )}
      </Stack>
      {score > 0 && (
        <LinearProgress
          variant="determinate"
          value={(score / MAX_SCORE) * 100}
          aria-label={t('games.personalBest')}
          aria-valuetext={`${score} / ${MAX_SCORE}`}
          sx={{ height: 3, borderRadius: 0 }}
        />
      )}
    </Stack>
  );
};
export default GameCardProgress;
