import { useTranslation } from 'react-i18next';
import { Link as RouterLink, useNavigate } from 'react-router';
import { Box, Button, ButtonBase, NativeSelect, Stack, Typography } from '@mui/material';
import {
  type GameCategory,
  catalogPath,
  gameCategories,
  gamePath,
  gamesInCategory,
  parseCategory,
  randomGame,
} from 'modules/games/ui/shared/catalog';
import IconifyIcon from 'shared/components/base/IconifyIcon';

type Props = { category: GameCategory; signedIn: boolean };

const GameFilters = ({ category, signedIn }: Props) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const label = t('games.categories.label');
  const options = gameCategories.map((value) => ({
    value,
    text: t(`games.categories.${value}`),
    count: gamesInCategory(value).length,
  }));

  return (
    <Stack
      direction="row"
      alignItems="center"
      justifyContent="space-between"
      gap={{ xs: 1, sm: 2 }}
      sx={{ px: 'var(--kep-content-inset)', borderBottom: 1, borderColor: 'divider' }}
    >
      <Stack
        component="nav"
        aria-label={label}
        direction="row"
        gap={{ md: 2.5, lg: 3.5 }}
        sx={{ display: { xs: 'none', md: 'flex' } }}
      >
        {options.map(({ value, text, count }) => (
          <ButtonBase
            component={RouterLink}
            key={value}
            to={catalogPath(value)}
            replace
            aria-current={category === value ? 'page' : undefined}
            sx={{
              minHeight: 66,
              gap: 0.8,
              borderRadius: 0,
              borderBottom: 2,
              borderColor: value === category ? 'primary.main' : 'transparent',
              color: value === category ? 'primary.main' : 'text.secondary',
              '&:hover': { color: 'primary.main' },
              '&:focus-visible': {
                outline: '2px solid',
                outlineColor: 'primary.main',
                outlineOffset: 3,
              },
            }}
          >
            <Typography variant="body2" fontWeight={600}>
              {text}
            </Typography>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {count}
            </Typography>
          </ButtonBase>
        ))}
      </Stack>
      <NativeSelect
        value={category}
        disableUnderline
        inputProps={{ 'aria-label': label }}
        onChange={(event) =>
          navigate(catalogPath(parseCategory(event.target.value)), { replace: true })
        }
        sx={{
          display: { xs: 'flex', md: 'none' },
          minWidth: 0,
          maxWidth: '100%',
          color: 'primary.main',
          '& select': {
            minHeight: 44,
            py: 0,
            fontSize: 14,
            fontWeight: 600,
            textOverflow: 'ellipsis',
          },
          '& select:focus-visible': { outline: '2px solid', outlineColor: 'primary.main' },
          '& option': { bgcolor: 'background.default', color: 'text.primary' },
        }}
      >
        {options.map(({ value, text, count }) => (
          <option key={value} value={value}>
            {text} ({count})
          </option>
        ))}
      </NativeSelect>
      <Button
        variant="text"
        aria-label={t('games.random')}
        onClick={() =>
          navigate(gamePath(randomGame(category, signedIn)), { state: { gamesCategory: category } })
        }
        sx={{ minWidth: 42, minHeight: 44, my: 0.75, flexShrink: 0, gap: 1, px: 1.25 }}
      >
        <IconifyIcon icon="mdi:shuffle-variant" width={20} />
        <Box
          component="span"
          sx={{ display: 'none', '@media (min-width: 480px)': { display: 'inline' } }}
        >
          {t('games.random')}
        </Box>
        <Box
          component="span"
          sx={{
            display: 'none',
            '@media (min-width: 390px) and (max-width: 479.95px)': { display: 'inline' },
          }}
        >
          {t('games.randomShort')}
        </Box>
      </Button>
    </Stack>
  );
};

export default GameFilters;
