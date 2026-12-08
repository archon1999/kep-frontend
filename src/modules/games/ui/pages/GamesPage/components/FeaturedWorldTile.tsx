import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router';
import { Box, Stack, Typography } from '@mui/material';
import { resources } from 'app/routes/resources';
import { contentHeadingSx, interactiveContentSx } from 'app/theme/styles/content';
import { designTokens } from 'app/theme/tokens';
import { gamePreviewSrc } from 'modules/games/ui/shared/catalog';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import MixedText from 'shared/components/common/MixedText';

const FeaturedWorldTile = () => {
  const { t } = useTranslation();

  return (
    <Stack
      component={RouterLink}
      to={resources.KeppyWorld}
      aria-label={`${t('keppyWorld.welcome')} · ${t('keppyWorld.enterWorld')}`}
      gap={{ xs: 1.5, md: 2.5 }}
      sx={{
        ...interactiveContentSx,
        color: 'text.primary',
        textDecoration: 'none',
        '&:focus-visible': {
          outline: '2px solid',
          outlineColor: 'primary.main',
          outlineOffset: -2,
        },
        '&:hover .world-action, &:focus-visible .world-action': {
          background: 'linear-gradient(110deg, var(--kep-ice), var(--kep-sand))',
        },
        p: 'var(--kep-content-inset)',
        justifyContent: 'center',
      }}
    >
      <Box
        component="img"
        src={gamePreviewSrc('world')}
        alt=""
        fetchPriority="high"
        sx={{ width: 1, aspectRatio: '16 / 9', objectFit: 'cover', bgcolor: 'action.hover' }}
      />
      <Box>
        <Stack direction="row" gap={0.75} alignItems="center" sx={{ color: 'primary.main', mb: 1 }}>
          <IconifyIcon icon="mdi:account-group-outline" width={18} />
          <Typography variant="body2" fontWeight={500}>
            {t('games.multiplayer')}
          </Typography>
        </Stack>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'minmax(0, 1fr) auto' },
            alignItems: 'center',
            gap: 1.25,
          }}
        >
          <Typography
            component="h2"
            sx={{ ...contentHeadingSx, fontSize: { xs: 26, md: 34 }, lineHeight: 1.15 }}
          >
            <MixedText>{t('keppyWorld.welcome')}</MixedText>
          </Typography>
          <Typography
            component="span"
            variant="button"
            className="world-action"
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1,
              px: 2.25,
              borderRadius: '999px',
              background: designTokens.gradient,
              color: 'var(--kep-accent-ink)',
              gridRow: { xs: 3, sm: 1 },
              gridColumn: { xs: 1, sm: 2 },
              justifySelf: 'start',
              minHeight: 42,
            }}
          >
            {t('keppyWorld.enterWorld')}
            <IconifyIcon icon="mdi:arrow-right" width={17} />
          </Typography>
          <Typography
            color="text.secondary"
            sx={{ gridColumn: '1 / -1', lineHeight: 1.55, fontSize: { xs: 14, md: 16 } }}
          >
            {t('keppyWorld.intro')}
          </Typography>
        </Box>
      </Box>
    </Stack>
  );
};

export default FeaturedWorldTile;
