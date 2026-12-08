import { useLayoutEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink, useLocation } from 'react-router';
import { Box, Button, Stack, Typography } from '@mui/material';
import type { GameId } from 'modules/games/domain';
import { gamePath, gamePreviewSrc, nextGame, parseCategory } from 'modules/games/ui/shared/catalog';
import IconifyIcon from 'shared/components/base/IconifyIcon';

type Props = {
  id: GameId;
  score: number;
  best: number;
  title: string;
  detail: string;
  onReplay: () => void;
};

const MiniGameCompletion = ({ id, score, best, title, detail, onReplay }: Props) => {
  const { t } = useTranslation();

  const { state } = useLocation();
  const next = nextGame(id);
  const result = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    result.current?.focus({ preventScroll: true });
    result.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }, []);

  return (
    <Box
      ref={result}
      role="region"
      aria-label={title}
      tabIndex={-1}
      sx={{
        scrollMarginTop: 128,
        outline: 0,
        width: '100%',
        border: 1,
        borderColor: 'divider',
        background:
          'linear-gradient(110deg, color-mix(in srgb, var(--kep-line) 42%, transparent), transparent 78%)',
        px: { xs: 2.5, sm: 3, md: 4 },
        py: { xs: 3, md: 4 },
        display: 'grid',
        gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) 220px' },
        gridTemplateAreas: { xs: '"score" "summary" "next"', md: '"summary score" "next next"' },
        alignItems: 'center',
        gap: { xs: 2, md: 4 },
      }}
    >
      <Stack sx={{ gridArea: 'summary', minWidth: 0 }} alignItems="flex-start" spacing={2.5}>
        <Box>
          <Typography
            component="h2"
            sx={{
              fontSize: { xs: 25, md: 29 },
              fontWeight: 700,
              lineHeight: 1.18,
              letterSpacing: '-0.035em',
            }}
          >
            {title}
          </Typography>
          <Typography
            variant="body1"
            color="text.secondary"
            sx={{ mt: 1, maxWidth: 520, lineHeight: 1.6 }}
          >
            {detail}
          </Typography>
        </Box>
        <Button
          variant="contained"
          size="large"
          onClick={onReplay}
          startIcon={<IconifyIcon icon="mdi:replay" width={20} />}
          sx={{ minHeight: 46, width: { xs: 1, sm: 'auto' } }}
        >
          {t('gamesMinis.common.playAgain')}
        </Button>
      </Stack>
      <Box
        sx={{
          gridArea: 'score',
          borderLeft: { md: 1 },
          borderColor: { md: 'divider' },
          pl: { md: 3 },
          minWidth: 0,
        }}
      >
        <Stack direction="row" alignItems="baseline" spacing={0.75}>
          <Typography
            sx={{
              typography: 'metric',
              fontSize: { xs: 48, md: 60 },
              fontWeight: 700,
              lineHeight: 1,
              letterSpacing: '-0.055em',
              fontVariantNumeric: 'tabular-nums',
              color: 'primary.main',
            }}
          >
            {score}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t('games.points')}
          </Typography>
        </Stack>
        <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mt: 1.5 }}>
          <IconifyIcon icon="mdi:trophy-outline" width={17} sx={{ color: 'var(--kep-gold)' }} />
          <Typography variant="body2" color="text.secondary">
            {t('gamesMinis.common.best', { best: Math.max(best, score) })}
          </Typography>
        </Stack>
      </Box>
      <Stack
        component={RouterLink}
        to={gamePath(next)}
        state={{ gamesCategory: parseCategory(state?.gamesCategory) }}
        direction="row"
        alignItems="center"
        gap={2}
        sx={{
          gridArea: 'next',
          minWidth: 0,
          borderTop: 1,
          borderColor: 'divider',
          pt: 2.5,
          color: 'text.primary',
          textDecoration: 'none',
          '&:hover, &:focus-visible': { color: 'primary.main' },
          '&:focus-visible': {
            outline: '2px solid',
            outlineColor: 'primary.main',
            outlineOffset: 4,
          },
        }}
      >
        <Box
          component="img"
          src={gamePreviewSrc(next)}
          alt=""
          sx={{ width: { xs: 76, sm: 112 }, aspectRatio: '16 / 9' }}
        />
        <Box sx={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
          <Typography variant="caption" color="text.secondary">
            {t('games.another')}
          </Typography>
          <Typography fontWeight={600}>{t(`games.catalog.${next}.title`)}</Typography>
        </Box>
        <IconifyIcon
          icon="mdi:arrow-right"
          width={20}
          sx={{ color: 'primary.main', flexShrink: 0 }}
        />
      </Stack>
    </Box>
  );
};

export default MiniGameCompletion;
