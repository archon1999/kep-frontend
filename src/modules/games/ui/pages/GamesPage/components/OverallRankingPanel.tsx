import { useTranslation } from 'react-i18next';
import { Box, Button, Skeleton, Stack, Typography } from '@mui/material';
import { contentInsetSx } from 'app/theme/styles/content';
import type { GamesOverview } from 'modules/games/application';
import type { GamesLeaderboard } from 'modules/games/domain';
import { gamesCatalog } from 'modules/games/ui/shared';
import LeaderboardPlayerRow from 'modules/games/ui/shared/components/LeaderboardPlayerRow';
import SectionHeader from 'shared/components/sections/common/SectionHeader';

type Props = {
  leaderboard?: GamesLeaderboard;
  leaderboardError?: unknown;
  isLoading: boolean;
  onRetryLeaderboard: () => void;
  overview: GamesOverview;
  overviewError?: unknown;
  overviewLoading: boolean;
  onRetryOverview: () => void;
  isAuthenticated: boolean;
};

const OverallRankingPanel = ({
  leaderboard,
  leaderboardError,
  isLoading,
  onRetryLeaderboard,
  overview,
  overviewError,
  overviewLoading,
  onRetryOverview,
  isAuthenticated,
}: Props) => {
  const { t } = useTranslation();
  const player = leaderboard?.currentUser;
  const partial = overview.unavailable.length > 0;
  const top = leaderboard?.top.slice(0, 10) ?? [];
  const scoreParts = gamesCatalog.map(({ id }) => ({
    id,
    score: overview.bestByGame[id] ?? 0,
  }));
  return (
    <Box
      component="aside"
      aria-labelledby="overall-ranking-heading"
      id="overall-ranking"
      tabIndex={-1}
      sx={{
        scrollMarginTop: 8,
        outline: 0,
        [`@media (min-width: 1200px) and (min-height: ${isAuthenticated ? 1200 : 940}px)`]: {
          alignSelf: 'start',
          position: 'sticky',
          top: 0,
        },
      }}
    >
      <SectionHeader id="overall-ranking-heading" title={t('games.overall')} />
      <Typography variant="body2" color="text.secondary" sx={{ ...contentInsetSx, pb: 0 }}>
        {t('games.rankDescription')}
      </Typography>
      {!isAuthenticated && overview.playedCount > 0 && (
        <Typography
          variant="body2"
          color="primary.main"
          sx={{ px: 'var(--kep-content-inset)', pt: 1.5 }}
        >
          {t('games.localScores')}
        </Typography>
      )}
      {isAuthenticated && (
        <Box sx={{ ...contentInsetSx, borderBottom: 1, borderColor: 'divider' }}>
          <Stack direction="row" gap={2} justifyContent="space-between" alignItems="baseline">
            <Box>
              <Typography variant="metric" fontSize={36}>
                {isLoading ? '—' : player ? player.score.toLocaleString() : '—'}
              </Typography>
              <Typography display="block" variant="label" color="text.secondary" sx={{ mt: 1 }}>
                {t('games.overallScore')}
              </Typography>
            </Box>
            <Box sx={{ textAlign: 'right' }}>
              <Typography variant="metric" fontSize={28}>
                {player ? `#${player.rank}` : '—'}
              </Typography>
              <Typography display="block" variant="label" color="text.secondary" sx={{ mt: 1 }}>
                {t('games.yourPosition')}
              </Typography>
            </Box>
          </Stack>
          <Stack direction="row" justifyContent="space-between" sx={{ mt: 3, mb: 1 }}>
            <Typography variant="caption" color="text.secondary">
              {t('games.played')}
            </Typography>
            <Typography variant="caption">
              {overviewLoading || overviewError || partial
                ? '—'
                : `${overview.playedCount}/${gamesCatalog.length}`}
            </Typography>
          </Stack>
          <Stack direction="row" gap={0.5}>
            {scoreParts.map(({ id, score }) => (
              <Box
                key={id}
                title={`${t(`games.catalog.${id}.title`)}: ${score}`}
                sx={{
                  flex: 1,
                  height: 4,
                  bgcolor: score ? 'primary.main' : 'action.disabledBackground',
                }}
              />
            ))}
          </Stack>
          {(Boolean(overviewError) || partial) && (
            <Stack gap={1} sx={{ mt: 2 }}>
              <Typography variant="caption" color="error.main">
                {t(partial ? 'games.partial' : 'games.overviewError')}
              </Typography>
              <Button size="small" onClick={onRetryOverview}>
                {t('games.retry')}
              </Button>
            </Stack>
          )}
        </Box>
      )}
      <Stack direction="row" justifyContent="space-between" gap={1} sx={contentInsetSx}>
        <Typography variant="label" color="text.secondary">
          {t('games.topTen')}
        </Typography>
        {leaderboard && (
          <Typography variant="caption" color="text.secondary">
            {t('games.players', { count: leaderboard.totalPlayers })}
          </Typography>
        )}
      </Stack>
      {leaderboardError ? (
        <Stack gap={1} sx={contentInsetSx}>
          <Typography variant="body2" color="error.main">
            {t('games.rankingError')}
          </Typography>
          <Button onClick={onRetryLeaderboard}>{t('games.retry')}</Button>
        </Stack>
      ) : isLoading ? (
        <Stack gap={1} sx={contentInsetSx}>
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} variant="rectangular" height={44} />
          ))}
        </Stack>
      ) : top.length ? (
        <Box component="ol" sx={{ m: 0, p: 0, listStyle: 'none' }}>
          {top.map((entry) => (
            <LeaderboardPlayerRow key={entry.userId} player={entry} />
          ))}
        </Box>
      ) : (
        <Typography variant="body2" color="text.secondary" sx={contentInsetSx}>
          {t('games.emptyRanking')}
        </Typography>
      )}
      {player && !top.some((entry) => entry.isCurrentUser) && (
        <Box component="ol" sx={{ m: 0, mt: 2, p: 0, listStyle: 'none' }}>
          <LeaderboardPlayerRow player={player} />
        </Box>
      )}
    </Box>
  );
};

export default OverallRankingPanel;
