import { useTranslation } from 'react-i18next';
import { Box, Button, Stack, Typography } from '@mui/material';
import { contentHeadingSx } from 'app/theme/styles/content';
import type { GameId } from 'modules/games/domain';
import { gamePreviewSrc, gamesCatalog } from 'modules/games/ui/shared/catalog';
import IconifyIcon from 'shared/components/base/IconifyIcon';

type Props = {
  id: GameId;
  title: string;
  description: string;
  action: string;
  onStart: () => void;
};

const MiniGameIntro = ({ id, title, description, action, onStart }: Props) => {
  const { t } = useTranslation();
  const game = gamesCatalog.find((entry) => entry.id === id);

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr)',
        '@media (min-width: 760px)': { gridTemplateColumns: 'minmax(0, 1.2fr) minmax(0, 1fr)' },
        gap: { xs: 2.5, md: 4, lg: 5 },
        alignItems: 'center',
      }}
    >
      <Box
        component="img"
        src={gamePreviewSrc(id)}
        alt=""
        fetchPriority="high"
        sx={{ display: 'block', width: 1, aspectRatio: '16 / 9', bgcolor: 'action.hover' }}
      />
      <Stack
        alignItems="flex-start"
        gap={{ xs: 1.5, md: 2 }}
        sx={{ minWidth: 0, pb: { xs: 1, md: 0 } }}
      >
        <Stack direction="row" alignItems="center" gap={0.75} color="primary.main">
          <IconifyIcon icon={game?.icon ?? 'mdi:gamepad-variant-outline'} width={18} />
          <Typography variant="body2" fontWeight={500}>
            {t(`games.catalog.${id}.type`)}
          </Typography>
        </Stack>
        <Typography
          component="h2"
          sx={{ ...contentHeadingSx, fontSize: { xs: 24, md: 30 }, lineHeight: 1.15 }}
        >
          {title === t(`games.catalog.${id}.title`) ? t('games.howToPlay') : title}
        </Typography>
        <Typography
          color="text.secondary"
          sx={{ maxWidth: 470, fontSize: { xs: 14, sm: 16 }, lineHeight: 1.6 }}
        >
          {description}
        </Typography>
        <Button
          variant="contained"
          size="large"
          onClick={onStart}
          endIcon={<IconifyIcon icon="mdi:arrow-right" width={19} />}
          sx={{ px: 2.75, mt: 0.75, minHeight: 46, width: { xs: 1, sm: 'auto' } }}
        >
          {action}
        </Button>
      </Stack>
    </Box>
  );
};

export default MiniGameIntro;
