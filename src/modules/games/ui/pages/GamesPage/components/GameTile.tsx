import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router';
import { Box, Stack, Typography } from '@mui/material';
import { contentHeadingSx, interactiveContentSx } from 'app/theme/styles/content';
import type { GameId } from 'modules/games/domain';
import { gamePath, gamePreviewSrc } from 'modules/games/ui/shared/catalog';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import MixedText from 'shared/components/common/MixedText';
import GameCardProgress from './GameCardProgress';

type Props = { id: GameId; best?: number; featured?: boolean };

const GameTile = ({ id, best, featured = false }: Props) => {
  const { t } = useTranslation();
  const title = t(`games.catalog.${id}.title`);
  return (
    <Box
      component={RouterLink}
      to={gamePath(id)}
      aria-label={`${t('games.play')} ${title}`}
      sx={{
        ...interactiveContentSx,
        display: 'grid',
        gridTemplateColumns: {
          xs: 'minmax(0, 34%) minmax(0, 1fr)',
          sm: featured ? 'minmax(0, 42%) minmax(0, 1fr)' : 'minmax(0, 1fr)',
        },
        gridTemplateRows: featured ? '1fr' : { sm: 'auto 1fr' },
        gap: { xs: 1.75, sm: 2.25, lg: featured ? 3 : 2.5 },
        p: { xs: 2, sm: 2.5, lg: featured ? 3.5 : 3 },
        minWidth: 0,
        color: 'text.primary',
        textDecoration: 'none',
        '&:hover .game-title, &:focus-visible .game-title': { color: 'primary.main' },
        '&:hover .game-arrow, &:focus-visible .game-arrow': { transform: 'translate(2px, -2px)' },
        '&:focus-visible': {
          outline: '2px solid',
          outlineColor: 'primary.main',
          outlineOffset: -2,
        },
        '@media (prefers-reduced-motion: reduce)': { '& .game-arrow': { transition: 'none' } },
      }}
    >
      <Box
        component="img"
        src={gamePreviewSrc(id)}
        alt=""
        loading={featured ? 'eager' : 'lazy'}
        sx={{
          width: 1,
          alignSelf: 'center',
          aspectRatio: { xs: '1.55', sm: '16 / 9' },
          objectFit: 'cover',
          bgcolor: 'action.hover',
        }}
      />
      <Stack gap={{ xs: 0.75, sm: 1.25 }} justifyContent="center" sx={{ minWidth: 0 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" gap={0.75}>
          <Typography
            className="game-title"
            component={featured ? 'h2' : 'h3'}
            sx={{ ...contentHeadingSx, fontSize: { xs: 18, sm: 21, lg: featured ? 26 : 23 } }}
          >
            <MixedText>{title}</MixedText>
          </Typography>
          <IconifyIcon
            className="game-arrow"
            icon="mdi:arrow-up-right"
            width={21}
            sx={{ color: 'primary.main', flexShrink: 0, transition: 'transform 180ms ease' }}
          />
        </Stack>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            lineHeight: 1.55,
            display: { xs: featured ? 'block' : 'none', sm: 'block' },
            '@media (max-width: 359.95px)': { display: 'none' },
          }}
        >
          {t(`games.catalog.${id}.description`)}
        </Typography>
        <Box sx={{ mt: featured ? 0 : { sm: 'auto' }, pt: { sm: 0.75 } }}>
          <GameCardProgress id={id} best={best} />
        </Box>
      </Stack>
    </Box>
  );
};

export default GameTile;
