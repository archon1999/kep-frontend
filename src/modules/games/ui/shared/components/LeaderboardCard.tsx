import { useTranslation } from 'react-i18next';
import { Box, Button, Skeleton, Stack, Typography } from '@mui/material';
import { contentGridSx, contentInsetSx } from 'app/theme/styles/content';
import { useGamesLeaderboard } from 'modules/games/application';
import type { LeaderboardId } from 'modules/games/domain';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import SectionHeader from 'shared/components/sections/common/SectionHeader';
import LeaderboardPlayerRow from './LeaderboardPlayerRow';

const LeaderboardCard = ({ id }: { id: LeaderboardId }) => {
  const { t } = useTranslation();
  const { data, error, isLoading, mutate } = useGamesLeaderboard(id);
  const top = data?.top.slice(0, 10) ?? [];
  const current = data?.currentUser;
  const split = top.length > 5;

  return (
    <Box
      component="section"
      aria-labelledby="game-ranking-title"
      sx={{ borderTop: 1, borderColor: 'divider' }}
    >
      <SectionHeader
        id="game-ranking-title"
        title={t(id === 'overall' ? 'games.overall' : 'games.leaderboard')}
        action={
          data && (
            <Stack direction="row" alignItems="center" gap={0.75} color="text.secondary">
              <IconifyIcon icon="mdi:account-group-outline" width={17} />
              <Typography variant="body2">
                {t('games.players', { count: data.totalPlayers })}
              </Typography>
            </Stack>
          )
        }
      />
      {isLoading ? (
        <Stack gap={1} sx={contentInsetSx}>
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} height={42} variant="rectangular" />
          ))}
        </Stack>
      ) : error ? (
        <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap" sx={contentInsetSx}>
          <Typography variant="body2" color="error.main">
            {t('games.rankingError')}
          </Typography>
          <Button onClick={() => void mutate()}>{t('games.retry')}</Button>
        </Stack>
      ) : top.length ? (
        <Box
          component="ol"
          sx={{
            ...contentGridSx,
            listStyle: 'none',
            m: 0,
            p: 0,
            borderBottom: 0,
            ...(split && {
              gridTemplateColumns: { md: 'repeat(2, minmax(0, 1fr))' },
              gridTemplateRows: { md: `repeat(${Math.ceil(top.length / 2)}, auto)` },
              gridAutoFlow: { md: 'column' },
            }),
          }}
        >
          {top.map((player) => (
            <LeaderboardPlayerRow key={player.userId} player={player} />
          ))}
        </Box>
      ) : (
        <Typography variant="body2" color="text.secondary" sx={contentInsetSx}>
          {t('games.emptyRanking')}
        </Typography>
      )}
      {current && !top.some((player) => player.isCurrentUser) && (
        <Box component="ol" sx={{ m: 0, p: 0, listStyle: 'none' }}>
          <LeaderboardPlayerRow player={current} />
        </Box>
      )}
    </Box>
  );
};

export default LeaderboardCard;
