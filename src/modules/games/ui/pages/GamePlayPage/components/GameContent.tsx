import { Suspense, lazy } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Box, Button, IconButton, Skeleton } from '@mui/material';
import { styled } from '@mui/material/styles';
import { listContentStyles, listFrameStyles } from 'app/theme/styles/listPage';
import { useGamePlaySession } from 'modules/games/application/hooks/useGamePlaySession';
import { type GameId } from 'modules/games/domain';
import {
  BrainGame,
  BugHuntGame,
  LogicCircuitGame,
  MemoryGridGame,
} from 'modules/games/ui/pages/GamePlayPage/components';
import { LeaderboardCard } from 'modules/games/ui/shared';
import GameHeader from 'modules/games/ui/shared/components/GameHeader';
import IconifyIcon from 'shared/components/base/IconifyIcon';

const PlayFrame = styled('div')(() => listFrameStyles);
const PlayContent = styled('div')(() => listContentStyles);

const CodeIslandsGame = lazy(
  () => import('modules/kepper-game/ui/pages/KepperGamePage/KepperGamePage'),
);
const KepperWorldGame = lazy(
  () => import('modules/games/ui/pages/KepperWorldPage/KepperWorldGame'),
);

const GameContent = ({ id }: { id: GameId }) => {
  const { t } = useTranslation();
  const { currentUser, score, audio } = useGamePlaySession(id);
  const title = t(`games.catalog.${id}.title`);
  const fullWidthGame = id === 'code-islands' || id === 'keppy-world';
  const gameComponent = (() => {
    switch (id) {
      case 'code-islands':
        return (
          <CodeIslandsGame
            key={currentUser?.username ?? 'guest'}
            onScore={score.record}
            onAudioStart={audio.startFromGesture}
            onAudioStop={audio.stop}
            onAudioCue={audio.playCue}
            embedded
          />
        );
      case 'keppy-world':
        return (
          <KepperWorldGame
            onScore={score.record}
            best={score.best}
            player={currentUser?.username}
          />
        );
      case 'bug-hunt':
        return <BugHuntGame onScore={score.record} best={score.best} audio={audio} />;
      case 'logic-circuit':
        return <LogicCircuitGame onScore={score.record} best={score.best} audio={audio} />;
      case 'memory-grid':
        return <MemoryGridGame onScore={score.record} best={score.best} audio={audio} />;
      case 'math-compare':
      case 'quick-math':
      case 'number-sequence':
      case 'number-hunt':
      case 'memory-matrix':
        return (
          <BrainGame key={id} id={id} onScore={score.record} best={score.best} audio={audio} />
        );
    }
  })();

  return (
    <PlayFrame sx={{ maxWidth: fullWidthGame ? 1440 : 1120 }}>
      <PlayContent>
        <GameHeader title={title}>
          {id !== 'keppy-world' && (
            <IconButton
              size="small"
              aria-label={t(audio.muted ? 'games.world.musicOn' : 'games.world.musicOff')}
              aria-pressed={!audio.muted}
              title={t(audio.muted ? 'games.world.musicOn' : 'games.world.musicOff')}
              onClick={audio.toggleMuted}
              sx={{
                width: 42,
                height: 42,
                border: 1,
                borderColor: 'divider',
                flex: '0 0 auto',
                color: audio.muted ? 'text.secondary' : 'primary.main',
              }}
            >
              <IconifyIcon
                icon={audio.muted ? 'mdi:music-note-off' : 'mdi:music-note'}
                width={19}
              />
            </IconButton>
          )}
        </GameHeader>
        {score.error && (
          <Alert
            severity="warning"
            action={
              <Button size="small" onClick={score.retry}>
                {t('games.retry')}
              </Button>
            }
          >
            {t('games.scoreError')}
          </Alert>
        )}
        <Box sx={{ minWidth: 0, p: { xs: 1.5, sm: 2.5, md: 3.5 } }}>
          <Suspense fallback={<Skeleton height={440} variant="rectangular" />}>
            {gameComponent}
          </Suspense>
        </Box>
        <LeaderboardCard id={id} />
      </PlayContent>
    </PlayFrame>
  );
};

export { GameContent };
