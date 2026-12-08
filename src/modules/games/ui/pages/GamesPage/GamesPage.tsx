import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { Box, Button, Stack } from '@mui/material';
import { contentGridSx } from 'app/theme/styles/content';
import { useGamesPage } from 'modules/games/application/hooks/useGamesPage';
import { gamesCatalog, gamesInCategory, parseCategory } from 'modules/games/ui/shared/catalog';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import PatternArtwork from 'shared/components/common/PatternArtwork';
import FramedPage from 'shared/components/sections/common/FramedPage';
import PageHeader from 'shared/components/sections/common/PageHeader';
import SectionHeader from 'shared/components/sections/common/SectionHeader';
import FeaturedWorldTile from './components/FeaturedWorldTile';
import GameFilters from './components/GameFilters';
import GameTile from './components/GameTile';
import OverallRankingPanel from './components/OverallRankingPanel';

const GamesPage = () => {
  const {
    currentUser,
    leaderboard,
    leaderboardError,
    isLoading,
    mutate,
    overview,
    overviewError,
    overviewLoading,
    refreshOverview,
  } = useGamesPage();

  const { t } = useTranslation();
  const [params] = useSearchParams();
  const category = parseCategory(params.get('category'));
  const showAll = category === 'all';
  const visible = showAll
    ? gamesCatalog.filter((game) => game.category !== 'adventure').map((game) => game.id)
    : gamesInCategory(category);

  return (
    <FramedPage>
      <PageHeader
        title={t('games.title')}
        subtitle={t('games.subtitle')}
        variant="detail"
        sx={{
          '&&.kep-page-detail': {
            flexWrap: 'nowrap',
            gap: 1,
            '& .kep-page-header-actions': { width: 'auto', flexShrink: 0 },
            '& .kep-page-hero-copy > p': { display: { xs: 'none', sm: 'block' } },
          },
        }}
        actionComponent={
          <Stack direction="row" alignItems="center" gap={2}>
            <PatternArtwork
              kind="competitions"
              sx={{ width: 148, display: { xs: 'none', md: 'block' } }}
            />
            <Button
              component="a"
              href="#overall-ranking"
              variant="outlined"
              aria-label={t('games.overall')}
              startIcon={<IconifyIcon icon="mdi:trophy-outline" width={19} />}
              sx={{
                minWidth: 42,
                px: { xs: 1.25, sm: 2 },
                minHeight: 42,
                '& .MuiButton-startIcon': { mr: { xs: 0, sm: 1 }, ml: 0 },
              }}
            >
              <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
                {t('games.overall')}
              </Box>
            </Button>
          </Stack>
        }
      />
      <GameFilters category={category} signedIn={Boolean(currentUser?.username)} />
      {showAll && (
        <Box
          component="section"
          aria-label={t('games.featured')}
          sx={{
            ...contentGridSx,
            gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1.1fr) minmax(0, 1fr)' },
          }}
        >
          <FeaturedWorldTile />
          <Box sx={{ ...contentGridSx, gridTemplateRows: 'repeat(2, 1fr)', borderBottom: 0 }}>
            <GameTile id="keppy-world" best={overview.bestByGame['keppy-world']} featured />
            <GameTile id="code-islands" best={overview.bestByGame['code-islands']} featured />
          </Box>
        </Box>
      )}
      <Box
        sx={{
          ...contentGridSx,
          gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) minmax(340px, 28%)' },
        }}
      >
        <Box component="section" aria-labelledby="game-list-heading">
          <SectionHeader
            id="game-list-heading"
            title={showAll ? t('games.quickGames') : t(`games.categories.${category}`)}
          />
          <Box
            sx={{
              ...contentGridSx,
              gridTemplateColumns: {
                xs: 'minmax(0, 1fr)',
                sm: showAll ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 1fr)',
              },
            }}
          >
            {visible.map((id) => (
              <GameTile
                key={id}
                id={id}
                category={category}
                best={id === 'world' ? undefined : overview.bestByGame[id]}
              />
            ))}
          </Box>
        </Box>
        <OverallRankingPanel
          leaderboard={leaderboard}
          leaderboardError={leaderboardError}
          isLoading={isLoading}
          onRetryLeaderboard={() => void mutate()}
          overview={overview}
          overviewError={overviewError}
          overviewLoading={overviewLoading}
          onRetryOverview={() => void refreshOverview()}
          isAuthenticated={Boolean(currentUser)}
        />
      </Box>
    </FramedPage>
  );
};

export default GamesPage;
